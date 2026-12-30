"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  fieldErrorsFrom,
  formDataToObject,
  type FormActionState,
} from "@/lib/forms";
import { assetSchema, snapshotSchema } from "@/lib/net-worth/schemas";
import { createClient } from "@/lib/supabase/server";

const NET_WORTH_PATH = "/patrimonio";
const SAVE_ERROR = "Não foi possível salvar agora. Tente novamente.";

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, userId: user.id };
}

function revalidateNetWorth() {
  revalidatePath(NET_WORTH_PATH);
  revalidatePath("/dashboard");
}

/* -------------------------------- Assets -------------------------------- */

export async function createAssetAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = assetSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase.from("assets").insert({
    user_id: userId,
    name: parsed.data.name,
    asset_class: parsed.data.assetClass,
    notes: parsed.data.notes,
    is_active: true,
  });

  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateNetWorth();
  return { success: "Ativo cadastrado.", submittedAt: Date.now() };
}

export async function updateAssetAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = assetSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("assets")
    .update({
      name: parsed.data.name,
      asset_class: parsed.data.assetClass,
      notes: parsed.data.notes,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateNetWorth();
  return { success: "Ativo atualizado.", submittedAt: Date.now() };
}

export async function setAssetActiveAction(
  id: string,
  isActive: boolean
): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase
    .from("assets")
    .update({ is_active: isActive })
    .eq("id", id)
    .eq("user_id", userId);
  revalidateNetWorth();
}

export async function deleteAssetAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase.from("assets").delete().eq("id", id).eq("user_id", userId);
  revalidateNetWorth();
}

/* ------------------------------ Snapshots ------------------------------ */

export async function upsertSnapshotAction(
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = snapshotSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase.from("asset_snapshots").upsert(
    {
      user_id: userId,
      asset_id: parsed.data.assetId,
      recorded_on: parsed.data.recordedOn,
      balance_cents: parsed.data.balance,
      contribution_cents: parsed.data.contribution,
    },
    { onConflict: "asset_id,recorded_on" }
  );

  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateNetWorth();
  return { success: "Snapshot registrado.", submittedAt: Date.now() };
}

export async function updateSnapshotAction(
  id: string,
  _prev: FormActionState,
  formData: FormData
): Promise<FormActionState> {
  const raw = formDataToObject(formData);
  const parsed = snapshotSchema.safeParse(raw);
  if (!parsed.success) return fieldErrorsFrom(parsed.error, raw);

  const { supabase, userId } = await getAuthenticatedClient();
  const { error } = await supabase
    .from("asset_snapshots")
    .update({
      recorded_on: parsed.data.recordedOn,
      balance_cents: parsed.data.balance,
      contribution_cents: parsed.data.contribution,
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) return { error: SAVE_ERROR, values: raw };

  revalidateNetWorth();
  return { success: "Snapshot atualizado.", submittedAt: Date.now() };
}

export async function deleteSnapshotAction(id: string): Promise<void> {
  const { supabase, userId } = await getAuthenticatedClient();
  await supabase
    .from("asset_snapshots")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  revalidateNetWorth();
}
