import type { Category } from "@/lib/cashflow/types";
import { createClient } from "@/lib/supabase/server";
import type { DebtInstallmentItem, DebtRecord } from "./types";

export interface DebtsPageData {
  debts: DebtRecord[];
  installments: DebtInstallmentItem[];
  categories: Category[];
}

export async function getDebtsPageData(): Promise<DebtsPageData> {
  const supabase = await createClient();

  const [debtsRes, installmentsRes, categoriesRes] = await Promise.all([
    supabase
      .from("debts")
      .select(
        "id, name, category_id, installment_amount_cents, total_installments, first_due_date"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("debt_installments")
      .select(
        "id, debt_id, installment_number, due_date, amount_cents, status, paid_at"
      )
      .order("installment_number", { ascending: true }),
    supabase
      .from("categories")
      .select("id, name, kind, color")
      .eq("kind", "debt")
      .order("name"),
  ]);

  const firstError =
    debtsRes.error ?? installmentsRes.error ?? categoriesRes.error;
  if (firstError) {
    throw new Error(`Falha ao carregar dívidas: ${firstError.message}`);
  }

  return {
    debts: (debtsRes.data ?? []).map((d) => ({
      ...d,
      installment_amount_cents: Number(d.installment_amount_cents),
      total_installments: Number(d.total_installments),
    })) as DebtRecord[],
    installments: (installmentsRes.data ?? []).map((i) => ({
      ...i,
      installment_number: Number(i.installment_number),
      amount_cents: Number(i.amount_cents),
    })) as DebtInstallmentItem[],
    categories: (categoriesRes.data ?? []) as Category[],
  };
}
