import { describe, expect, it } from "vitest";
import { computeNetWorthSeries, computeNetWorthSummary } from "./evolution";
import type { AssetRecord, AssetSnapshotRecord } from "./types";

const assets: AssetRecord[] = [
  {
    id: "a1",
    name: "Tesouro Selic",
    asset_class: "fixed_income",
    notes: null,
    is_active: true,
  },
  {
    id: "a2",
    name: "ETFs",
    asset_class: "stocks",
    notes: null,
    is_active: true,
  },
  {
    id: "a3",
    name: "Antigo CDB",
    asset_class: "fixed_income",
    notes: null,
    is_active: false,
  },
];

const snapshots: AssetSnapshotRecord[] = [
  {
    id: "s1",
    asset_id: "a1",
    recorded_on: "2026-06-30",
    balance_cents: 1000000,
    contribution_cents: 50000,
  },
  {
    id: "s2",
    asset_id: "a2",
    recorded_on: "2026-09-15",
    balance_cents: 400000,
    contribution_cents: 400000,
  },
  {
    id: "s3",
    asset_id: "a1",
    recorded_on: "2026-11-30",
    balance_cents: 1200000,
    contribution_cents: 100000,
  },
  {
    id: "s4",
    asset_id: "a3",
    recorded_on: "2026-11-30",
    balance_cents: 999999,
    contribution_cents: 0,
  },
];

describe("computeNetWorthSeries", () => {
  it("carries forward balances for assets updated on different dates and excludes inactive assets", () => {
    const series = computeNetWorthSeries(assets, snapshots, "all");
    expect(series).toEqual([
      {
        date: "2026-06-30",
        totalBalanceCents: 1000000,
        dayContributionCents: 50000,
      },
      {
        date: "2026-09-15",
        totalBalanceCents: 1400000, // 10k carried forward + 4k ETFs
        dayContributionCents: 400000,
      },
      {
        date: "2026-11-30",
        totalBalanceCents: 1600000, // 12k Tesouro + 4k ETFs (a3 inactive ignored)
        dayContributionCents: 100000,
      },
    ]);
  });

  it("filters series by time range (3m, 6m, 12m)", () => {
    const ref = "2026-12-01";
    expect(computeNetWorthSeries(assets, snapshots, "3m", ref)).toHaveLength(2); // 09-15 & 11-30
    expect(computeNetWorthSeries(assets, snapshots, "6m", ref)).toHaveLength(3);
    expect(computeNetWorthSeries(assets, snapshots, "12m", ref)).toHaveLength(3);
  });

  it("returns empty array when no active snapshots exist", () => {
    expect(computeNetWorthSeries(assets, [], "all")).toEqual([]);
  });
});

describe("computeNetWorthSummary", () => {
  it("computes current total, variation vs previous period, and breakdown by class", () => {
    const series = computeNetWorthSeries(assets, snapshots, "all");
    const summary = computeNetWorthSummary(assets, snapshots, series);

    expect(summary.currentTotalCents).toBe(1600000);
    expect(summary.previousTotalCents).toBe(1400000);
    expect(summary.deltaCents).toBe(200000);
    expect(summary.deltaPercent).toBe(14.3);
    expect(summary.breakdownByClass).toEqual([
      {
        assetClass: "fixed_income",
        label: "Renda Fixa",
        color: "#0f766e",
        totalCents: 1200000,
        sharePercent: 75,
      },
      {
        assetClass: "stocks",
        label: "Ações",
        color: "#2563eb",
        totalCents: 400000,
        sharePercent: 25,
      },
    ]);
  });
});
