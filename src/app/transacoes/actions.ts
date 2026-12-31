"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  categorySchema,
  recurringExpenseSchema,
  transactionSchema,
} from "@/lib/cashflow/schemas";
import { resolveDueDate, parseYearMonth } from "@/lib/date";
import {
  fieldErrorsFrom,
  formDataToObject,
  type FormActionState,
} from "@/lib/forms";
import { createClient } from "@/lib/supabase/server";

const CASHFLOW_PATH = "/transacoes";

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

function revalidateCashflow() {
  revalidatePath(CASHFLOW_PATH);
  revalidatePath("/dashboard");
  revalidatePath("/calendario");
}

const SAVE_ERROR = "Não foi possível salvar agora. Tente novamente.";

/* ----------------------------- Transactions ----------------------------- */

export async function createTransactionAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();

  if (parsed.data.isRecurring) {
    const dueDay =
      parsed.data.dueDay ?? Number(parsed.data.occurredOn.split("-")[2]);
    const { data: createdRecurring, error: recurringError } = await supabase
      .from("recurring_expenses")
      .insert({
        user_id: userId,
        type: parsed.data.type,
        description: parsed.data.description,
        amount_cents: parsed.data.amount,
        due_day: dueDay,
        start_date: parsed.data.occurredOn,
        category_id: parsed.data.categoryId,
        is_active: true,
      })
      .select("id")
      .single();

    if (recurringError || !createdRecurring) {
      return { error: SAVE_ERROR, values: raw };
    }

    const { error: txError } = await supabase.from("transactions").insert({
      user_id: userId,
      type: parsed.data.type,
      description: parsed.data.description,
      amount_cents: parsed.data.amount,
      occurred_on: parsed.data.occurredOn,
      category_id: parsed.data.categoryId,
      status: parsed.data.status,
      recurring_expense_id: createdRecurring.id,
    });

    if (txError) {
      await supabase
        .from("recurring_expenses")
        .delete()
        .eq("id", createdRecurring.id)
        .eq("user_id", userId);
      return { error: SAVE_ERROR, values: raw };
    }

    revalidateCashflow();
    return { success: "Lançamento recorrente adicionado.", submittedAt: Date.now() };
  }

  const { error } = await supabase.from("transactions").insert({
    user_id: userId,
    type: parsed.data.type,
    description: parsed.data.description,
    amount_cents: parsed.data.amount,
    occurred_on: parsed.data.occurredOn,
    category_id: parsed.data.categoryId,
    status: parsed.data.status,
  });
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Lançamento adicionado.", submittedAt: Date.now() };
}

export async function updateTransactionAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("transactions")
    .update({
      type: parsed.data.type,
      description: parsed.data.description,
      amount_cents: parsed.data.amount,
      occurred_on: parsed.data.occurredOn,
      category_id: parsed.data.categoryId,
      status: parsed.data.status,
    })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Lançamento atualizado.", submittedAt: Date.now() };
}

export async function setTransactionStatusAction(
  id: string,
  status: "pending" | "settled"
): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase
    .from("transactions")
    .update({ status })
    .eq("id", id)
    .eq("user_id", userId);
  revalidateCashflow();
}

export async function deleteTransactionAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase.from("transactions").delete().eq("id", id).eq("user_id", userId);
  revalidateCashflow();
}

/* ------------------------------ Categories ------------------------------ */

export async function createCategoryAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase.from("categories").insert({
    user_id: userId,
    ...parsed.data,
  });
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Categoria criada.", submittedAt: Date.now() };
}

export async function updateCategoryAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("categories")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Categoria atualizada.", submittedAt: Date.now() };
}

export async function deleteCategoryAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase.from("categories").delete().eq("id", id).eq("user_id", userId);
  revalidateCashflow();
}

/* -------------------------- Recurring expenses -------------------------- */

export async function createRecurringExpenseAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = recurringExpenseSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase.from("recurring_expenses").insert({
    user_id: userId,
    type: parsed.data.type,
    description: parsed.data.description,
    amount_cents: parsed.data.amount,
    due_day: parsed.data.dueDay,
    start_date: parsed.data.startDate,
    category_id: parsed.data.categoryId,
    is_active: true,
  });
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Item recorrente adicionado.", submittedAt: Date.now() };
}

export async function updateRecurringExpenseAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = recurringExpenseSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("recurring_expenses")
    .update({
      type: parsed.data.type,
      description: parsed.data.description,
      amount_cents: parsed.data.amount,
      due_day: parsed.data.dueDay,
      start_date: parsed.data.startDate,
      category_id: parsed.data.categoryId,
    })
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateCashflow();
  return { success: "Item recorrente atualizado.", submittedAt: Date.now() };
}

export async function setRecurringExpenseActiveAction(
  id: string,
  isActive: boolean
): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase
    .from("recurring_expenses")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("user_id", userId);
  revalidateCashflow();
}

export async function deleteRecurringExpenseAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  // Linked transactions keep their history (FK is ON DELETE SET NULL).
  await supabase
    .from("recurring_expenses")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  revalidateCashflow();
}

/**
 * Records the payment of a recurring expense for a given month ("YYYY-MM") by creating
 * a settled transaction linked to it. The amount is read server-side from the recurring
 * expense to preserve the value paid in that month.
 */
export async function markRecurringExpensePaidAction(
  recurringId: string,
  yearMonth: string
): Promise<void> {
  const { year, month } = parseYearMonth(yearMonth);
  const { supabase, userId } = await getAuthenticatedClient();

  const { data: recurring } = await supabase
    .from("recurring_expenses")
    .select("id, type, description, amount_cents, due_day, category_id")
    .eq("id", recurringId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!recurring) return;

  await supabase.from("transactions").insert({
    user_id: userId,
    type: recurring.type,
    description: recurring.description,
    amount_cents: Number(recurring.amount_cents),
    occurred_on: resolveDueDate(year, month, Number(recurring.due_day)),
    category_id: recurring.category_id,
    status: "settled",
    recurring_expense_id: recurring.id,
  });
  revalidateCashflow();
}
