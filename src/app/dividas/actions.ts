"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateInstallmentSchedule } from "@/lib/debts/payoff";
import { debtCreateSchema, debtUpdateSchema } from "@/lib/debts/schemas";
import {
  fieldErrorsFrom,
  formDataToObject,
  type FormActionState,
} from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";

const DEBTS_PATH = "/dividas";
const SAVE_ERROR = "Não foi possível salvar a dívida agora. Tente novamente.";

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

function revalidateDebts() {
  revalidatePath(DEBTS_PATH);
  revalidatePath("/dashboard");
  revalidatePath("/transacoes");
  revalidatePath("/calendario");
}

export async function createDebtAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = debtCreateSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();

  const { data: createdDebt, error: debtError } = await supabase
    .from("debts")
    .insert({
      user_id: userId,
      name: parsed.data.name,
      category_id: parsed.data.categoryId,
      installment_amount_cents: parsed.data.installmentAmount,
      total_installments: parsed.data.totalInstallments,
      first_due_date: parsed.data.firstDueDate,
    })
    .select("id")
    .single();

  if (debtError || !createdDebt) {
    return { error: SAVE_ERROR, values: raw };
  }

  const schedule = generateInstallmentSchedule({
    totalInstallments: parsed.data.totalInstallments,
    installmentAmountCents: parsed.data.installmentAmount,
    firstDueDate: parsed.data.firstDueDate,
    initialPaidCount: parsed.data.initialPaidCount,
  });

  const rows = schedule.map((item) => ({
    user_id: userId,
    debt_id: createdDebt.id,
    ...item,
  }));

  const { error: installmentsError } = await supabase
    .from("debt_installments")
    .insert(rows);

  if (installmentsError) {
    // Clean up orphaned parent debt if batch insert fails.
    await supabase
      .from("debts")
      .delete()
      .eq("id", createdDebt.id)
      .eq("user_id", userId);
    return { error: SAVE_ERROR, values: raw };
  }

  revalidateDebts();
  return {
    success: "Dívida e cronograma de parcelas cadastrados.",
    submittedAt: Date.now(),
  };
}

export async function updateDebtAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = debtUpdateSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("debts")
    .update({
      name: parsed.data.name,
      category_id: parsed.data.categoryId,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateDebts();
  return { success: "Dívida atualizada.", submittedAt: Date.now() };
}

export async function deleteDebtAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase.from("debts").delete().eq("id", id).eq("user_id", userId);
  revalidateDebts();
}

export async function setInstallmentStatusAction(
  installmentId: string,
  status: "pending" | "paid"
): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase
    .from("debt_installments")
    .update({
      status,
      paid_at: status === "paid" ? new Date().toISOString() : null,
    })
    .eq("id", installmentId)
    .eq("user_id", userId);
  revalidateDebts();
}
