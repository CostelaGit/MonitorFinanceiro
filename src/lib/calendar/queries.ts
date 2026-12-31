import type {
  RecurringExpenseRecord,
  TransactionRecord,
} from "@/lib/cashflow/types";
import { getMonthBounds } from "@/lib/date";
import type { DebtInstallmentItem } from "@/lib/debts/types";
import { createClient } from "@/lib/supabase/server";

export interface CalendarMonthData {
  transactions: TransactionRecord[];
  recurringExpenses: RecurringExpenseRecord[];
  debtInstallments: DebtInstallmentItem[];
  debtNamesById: Record<string, string>;
}

export async function getCalendarMonthData(
  year: number,
  month: number
): Promise<CalendarMonthData> {
  const supabase = await createClient();
  const { start, end } = getMonthBounds(year, month);

  const [transactionsRes, recurringRes, installmentsRes, debtsRes] =
    await Promise.all([
      supabase
        .from("transactions")
        .select(
          "id, type, description, amount_cents, occurred_on, status, category_id, recurring_expense_id"
        )
        .gte("occurred_on", start)
        .lte("occurred_on", end)
        .order("occurred_on", { ascending: true }),
      supabase
        .from("recurring_expenses")
        .select(
          "id, type, description, amount_cents, due_day, is_active, start_date, category_id"
        ),
      supabase
        .from("debt_installments")
        .select(
          "id, debt_id, installment_number, due_date, amount_cents, status, paid_at"
        )
        .gte("due_date", start)
        .lte("due_date", end)
        .order("due_date", { ascending: true }),
      supabase.from("debts").select("id, name"),
    ]);

  const firstError =
    transactionsRes.error ??
    recurringRes.error ??
    installmentsRes.error ??
    debtsRes.error;
  if (firstError) {
    throw new Error(`Falha ao carregar calendário: ${firstError.message}`);
  }

  const debtNamesById: Record<string, string> = {};
  for (const debt of debtsRes.data ?? []) {
    debtNamesById[debt.id] = debt.name;
  }

  return {
    transactions: (transactionsRes.data ?? []).map((t) => ({
      ...t,
      amount_cents: Number(t.amount_cents),
    })) as TransactionRecord[],
    recurringExpenses: (recurringRes.data ?? []).map((r) => ({
      ...r,
      amount_cents: Number(r.amount_cents),
      due_day: Number(r.due_day),
    })) as RecurringExpenseRecord[],
    debtInstallments: (installmentsRes.data ?? []).map((i) => ({
      ...i,
      installment_number: Number(i.installment_number),
      amount_cents: Number(i.amount_cents),
    })) as DebtInstallmentItem[],
    debtNamesById,
  };
}
