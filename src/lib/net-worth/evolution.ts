import { addMonths, getTodayISODate } from "@/lib/date";
import {
  ASSET_CLASS_COLORS,
  ASSET_CLASS_LABELS,
  type AssetClass,
  type AssetClassBreakdown,
  type AssetRecord,
  type AssetSnapshotRecord,
  type NetWorthPoint,
  type NetWorthSummary,
  type TimeRange,
} from "./types";

const RANGE_MONTHS: Record<Exclude<TimeRange, "all">, number> = {
  "3m": -3,
  "6m": -6,
  "12m": -12,
};

/**
 * Computes a chronological net worth series using carry-forward of each active
 * asset's latest recorded balance up to each date, then filters by time range.
 */
export function computeNetWorthSeries(
  assets: AssetRecord[],
  snapshots: AssetSnapshotRecord[],
  range: TimeRange = "all",
  referenceDate?: string
): NetWorthPoint[] {
  const activeIds = new Set(
    assets.filter((a) => a.is_active).map((a) => a.id)
  );
  if (activeIds.size === 0) return [];

  const activeSnapshots = snapshots
    .filter((s) => activeIds.has(s.asset_id))
    .sort((a, b) => a.recorded_on.localeCompare(b.recorded_on));

  if (activeSnapshots.length === 0) return [];

  const dates = Array.from(
    new Set(activeSnapshots.map((s) => s.recorded_on))
  ).sort();

  const byDate = new Map<string, AssetSnapshotRecord[]>();
  for (const s of activeSnapshots) {
    const list = byDate.get(s.recorded_on) ?? [];
    list.push(s);
    byDate.set(s.recorded_on, list);
  }

  const latestBalance = new Map<string, number>();
  const allPoints: NetWorthPoint[] = [];

  for (const date of dates) {
    let dayContributionCents = 0;
    for (const snap of byDate.get(date) ?? []) {
      latestBalance.set(snap.asset_id, snap.balance_cents);
      dayContributionCents += snap.contribution_cents;
    }

    let totalBalanceCents = 0;
    for (const balance of latestBalance.values()) {
      totalBalanceCents += balance;
    }

    allPoints.push({
      date,
      totalBalanceCents,
      dayContributionCents,
    });
  }

  if (range === "all") return allPoints;

  const anchor = referenceDate ?? dates[dates.length - 1] ?? getTodayISODate();
  const cutoff = addMonths(anchor, RANGE_MONTHS[range]);
  return allPoints.filter((point) => point.date >= cutoff);
}

/**
 * Computes current total net worth, variation vs previous recorded point,
 * latest snapshot per active asset, and breakdown by asset class.
 */
export function computeNetWorthSummary(
  assets: AssetRecord[],
  snapshots: AssetSnapshotRecord[],
  series: NetWorthPoint[]
): NetWorthSummary {
  const activeAssets = assets.filter((a) => a.is_active);
  const activeIds = new Set(activeAssets.map((a) => a.id));

  const latestSnapshotByAsset: Record<string, AssetSnapshotRecord> = {};
  for (const snap of snapshots) {
    if (!activeIds.has(snap.asset_id)) continue;
    const existing = latestSnapshotByAsset[snap.asset_id];
    if (!existing || snap.recorded_on >= existing.recorded_on) {
      latestSnapshotByAsset[snap.asset_id] = snap;
    }
  }

  let currentTotalCents = 0;
  const totalsByClass = new Map<AssetClass, number>();

  for (const asset of activeAssets) {
    const latest = latestSnapshotByAsset[asset.id];
    if (!latest) continue;
    currentTotalCents += latest.balance_cents;
    totalsByClass.set(
      asset.asset_class,
      (totalsByClass.get(asset.asset_class) ?? 0) + latest.balance_cents
    );
  }

  let previousTotalCents: number | null = null;
  let deltaCents: number | null = null;
  let deltaPercent: number | null = null;

  if (series.length >= 2) {
    const latestPoint = series[series.length - 1];
    const prevPoint = series[series.length - 2];
    previousTotalCents = prevPoint.totalBalanceCents;
    deltaCents = latestPoint.totalBalanceCents - prevPoint.totalBalanceCents;
    deltaPercent =
      prevPoint.totalBalanceCents > 0
        ? Math.round((deltaCents / prevPoint.totalBalanceCents) * 1000) / 10
        : null;
  }

  const breakdownByClass: AssetClassBreakdown[] = Array.from(
    totalsByClass.entries()
  )
    .map(([assetClass, totalCents]) => ({
      assetClass,
      label: ASSET_CLASS_LABELS[assetClass],
      color: ASSET_CLASS_COLORS[assetClass],
      totalCents,
      sharePercent:
        currentTotalCents > 0
          ? Math.round((totalCents / currentTotalCents) * 1000) / 10
          : 0,
    }))
    .sort((a, b) => b.totalCents - a.totalCents);

  return {
    currentTotalCents,
    previousTotalCents,
    deltaCents,
    deltaPercent,
    breakdownByClass,
    latestSnapshotByAsset,
  };
}
