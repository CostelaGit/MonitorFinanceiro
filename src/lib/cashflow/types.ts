export type TransactionType = "income" | "expense";
export type TransactionStatus = "pending" | "settled";
export type CategoryKind = "income" | "expense" | "debt";

export interface Category {
  id: string;
  name: string;
  kind: CategoryKind;
  color: string;
}

export interface TransactionRecord {
  id: string;
  type: TransactionType;
  description: string;
  amount_cents: number;
  occurred_on: string; // YYYY-MM-DD
  status: TransactionStatus;
  category_id: string | null;
  recurring_expense_id: string | null;
}

export interface RecurringExpenseRecord {
  id: string;
  type: TransactionType;
  description: string;
  amount_cents: number;
  due_day: number; // 1-31
  is_active: boolean;
  start_date: string; // YYYY-MM-DD
  category_id: string | null;
}

export interface DebtInstallmentRecord {
  id: string;
  debt_id: string;
  due_date: string; // YYYY-MM-DD
  amount_cents: number;
  status: "pending" | "paid";
}

export interface ProjectedRecurringExpense {
  recurring: RecurringExpenseRecord;
  dueDate: string; // YYYY-MM-DD
  amountCents: number;
  status: TransactionStatus;
  /** Transaction recorded for this recurring expense in the month, if any. */
  linkedTransactionId: string | null;
  /** True when no transaction was recorded yet and the entry is projected. */
  isProjected: boolean;
}

export interface MonthlySummary {
  incomeTotal: number;
  incomeReceived: number;
  recurringIncome: number;
  oneTimeExpenses: number;
  recurringExpenses: number;
  debtInstallments: number;
  expenseTotal: number;
  expensePaid: number;
  /** Projected balance: all income minus all expense commitments in the month. */
  netBalance: number;
  /** Realized balance: received income minus paid expenses. */
  realizedBalance: number;
}
