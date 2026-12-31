import { getMonthBounds } from "@/lib/date";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  DebtInstallmentRecord,
  RecurringExpenseRecord,
  TransactionRecord,
} from "./types";

export interface CashflowMonthData {
  categories: Category[];
  transactions: TransactionRecord[];
  recurringExpenses: RecurringExpenseRecord[];
  debtInstallments: DebtInstallmentRecord[];
}

export async function getCashflowMonthData(
  year: number,
  month: number
): Promise<CashflowMonthData> {
  const supabase = await createClient();
  const { start, end } = getMonthBounds(year, month);

  const [categories, transactions, recurring, installments] = await Promise.all([
    supabase.from("categories").select("id, name, kind, color").order("name"),
    supabase
      .from("transactions")
      .select(
        "id, type, description, amount_cents, occurred_on, status, category_id, recurring_expense_id"
      )
      .gte("occurred_on", start)
      .lte("occurred_on", end)
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("recurring_expenses")
      .select(
        "id, type, description, amount_cents, due_day, is_active, start_date, category_id"
      )
      .order("due_day"),
    supabase
      .from("debt_installments")
      .select("id, debt_id, due_date, amount_cents, status")
      .gte("due_date", start)
      .lte("due_date", end),
  ]);

  const firstError =
    categories.error ?? transactions.error ?? recurring.error ?? installments.error;
  if (firstError) {
    throw new Error(`Falha ao carregar dados financeiros: ${firstError.message}`);
  }

  return {
    categories: (categories.data ?? []) as Category[],
    transactions: (transactions.data ?? []).map((t) => ({
      ...t,
      amount_cents: Number(t.amount_cents),
    })) as TransactionRecord[],
    recurringExpenses: (recurring.data ?? []).map((r) => ({
      ...r,
      amount_cents: Number(r.amount_cents),
      due_day: Number(r.due_day),
    })) as RecurringExpenseRecord[],
    debtInstallments: (installments.data ?? []).map((i) => ({
      ...i,
      amount_cents: Number(i.amount_cents),
    })) as DebtInstallmentRecord[],
  };
}
