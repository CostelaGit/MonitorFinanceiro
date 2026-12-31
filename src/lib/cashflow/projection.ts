import {
  compareYearMonth,
  parseISODate,
  resolveDueDate,
} from "@/lib/date";
import type {
  DebtInstallmentRecord,
  MonthlySummary,
  ProjectedRecurringExpense,
  RecurringExpenseRecord,
  TransactionRecord,
} from "./types";

function isInMonth(dateStr: string, year: number, month: number): boolean {
  const date = parseISODate(dateStr);
  return date.year === year && date.month === month;
}

/**
 * Projects recurring expenses for a given month.
 *
 * Rules:
 * - A transaction linked to a recurring expense (recurring_expense_id) in the month
 *   replaces the projection, preserving its recorded amount/status (no duplicates).
 *   This applies even if the recurring expense was later paused (history is preserved).
 * - Without a linked transaction, only active recurring expenses whose start month is
 *   on or before the target month are projected.
 * - due_day is clamped to the last valid day of the month (e.g. 31 -> Feb 28/29).
 */
export function projectRecurringExpenses(
  recurringExpenses: RecurringExpenseRecord[],
  transactions: TransactionRecord[],
  year: number,
  month: number
): ProjectedRecurringExpense[] {
  const linkedByRecurring = new Map<string, TransactionRecord>();
  for (const transaction of transactions) {
    if (
      transaction.recurring_expense_id &&
      isInMonth(transaction.occurred_on, year, month) &&
      !linkedByRecurring.has(transaction.recurring_expense_id)
    ) {
      linkedByRecurring.set(transaction.recurring_expense_id, transaction);
    }
  }

  const projected: ProjectedRecurringExpense[] = [];

  for (const recurring of recurringExpenses) {
    const linked = linkedByRecurring.get(recurring.id);
    if (linked) {
      projected.push({
        recurring,
        dueDate: linked.occurred_on,
        amountCents: linked.amount_cents,
        status: linked.status,
        linkedTransactionId: linked.id,
        isProjected: false,
      });
      continue;
    }

    if (!recurring.is_active) continue;

    const start = parseISODate(recurring.start_date);
    if (compareYearMonth(start, { year, month }) > 0) continue;

    projected.push({
      recurring,
      dueDate: resolveDueDate(year, month, recurring.due_day),
      amountCents: recurring.amount_cents,
      status: "pending",
      linkedTransactionId: null,
      isProjected: true,
    });
  }

  return projected.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

/**
 * Computes the monthly cashflow summary: income, one-time expenses, recurring
 * expenses (projected or recorded) and debt installments due in the month.
 */
export function computeMonthlySummary(input: {
  year: number;
  month: number;
  transactions: TransactionRecord[];
  projectedRecurring: ProjectedRecurringExpense[];
  debtInstallments?: DebtInstallmentRecord[];
}): MonthlySummary {
  const { year, month, transactions, projectedRecurring } = input;
  const debtInstallments = input.debtInstallments ?? [];

  const monthTransactions = transactions.filter((t) =>
    isInMonth(t.occurred_on, year, month)
  );

  const linkedIds = new Set(
    projectedRecurring
      .map((p) => p.linkedTransactionId)
      .filter((id): id is string => id !== null)
  );

  let incomeTotal = 0;
  let incomeReceived = 0;
  let oneTimeExpenses = 0;
  let oneTimePaid = 0;

  for (const t of monthTransactions) {
    // Transactions already represented by a recurring projection are not double counted.
    if (linkedIds.has(t.id)) continue;
    if (t.type === "income") {
      incomeTotal += t.amount_cents;
      if (t.status === "settled") incomeReceived += t.amount_cents;
      continue;
    }
    oneTimeExpenses += t.amount_cents;
    if (t.status === "settled") oneTimePaid += t.amount_cents;
  }

  let recurringIncome = 0;
  let recurringExpenses = 0;
  let recurringPaid = 0;
  for (const p of projectedRecurring) {
    if (p.recurring.type === "income") {
      recurringIncome += p.amountCents;
      incomeTotal += p.amountCents;
      if (p.status === "settled") incomeReceived += p.amountCents;
    } else {
      recurringExpenses += p.amountCents;
      if (p.status === "settled") recurringPaid += p.amountCents;
    }
  }

  let debtTotal = 0;
  let debtPaid = 0;
  for (const installment of debtInstallments) {
    if (!isInMonth(installment.due_date, year, month)) continue;
    debtTotal += installment.amount_cents;
    if (installment.status === "paid") debtPaid += installment.amount_cents;
  }

  const expenseTotal = oneTimeExpenses + recurringExpenses + debtTotal;
  const expensePaid = oneTimePaid + recurringPaid + debtPaid;

  return {
    incomeTotal,
    incomeReceived,
    recurringIncome,
    oneTimeExpenses,
    recurringExpenses,
    debtInstallments: debtTotal,
    expenseTotal,
    expensePaid,
    netBalance: incomeTotal - expenseTotal,
    realizedBalance: incomeReceived - expensePaid,
  };
}
