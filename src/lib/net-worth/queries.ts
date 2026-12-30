import { createClient } from "@/lib/supabase/server";
import type { AssetRecord, AssetSnapshotRecord } from "./types";

export interface NetWorthPageData {
  assets: AssetRecord[];
  snapshots: AssetSnapshotRecord[];
}

export async function getNetWorthPageData(): Promise<NetWorthPageData> {
  const supabase = await createClient();

  const [assetsRes, snapshotsRes] = await Promise.all([
    supabase
      .from("assets")
      .select("id, name, asset_class, notes, is_active")
      .order("is_active", { ascending: false })
      .order("name"),
    supabase
      .from("asset_snapshots")
      .select("id, asset_id, recorded_on, balance_cents, contribution_cents")
      .order("recorded_on", { ascending: false }),
  ]);

  const firstError = assetsRes.error ?? snapshotsRes.error;
  if (firstError) {
    throw new Error(`Falha ao carregar patrimônio: ${firstError.message}`);
  }

  return {
    assets: (assetsRes.data ?? []) as AssetRecord[],
    snapshots: (snapshotsRes.data ?? []).map((s) => ({
      ...s,
      balance_cents: Number(s.balance_cents),
      contribution_cents: Number(s.contribution_cents),
    })) as AssetSnapshotRecord[],
  };
}
