export type AssetClass =
  | "fixed_income"
  | "stocks"
  | "funds"
  | "crypto"
  | "cash"
  | "real_estate"
  | "other";

export const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  fixed_income: "Renda Fixa",
  stocks: "Ações",
  funds: "Fundos / FIIs",
  crypto: "Criptomoedas",
  cash: "Reserva / Caixa",
  real_estate: "Imóveis",
  other: "Outros",
};

export const ASSET_CLASS_COLORS: Record<AssetClass, string> = {
  fixed_income: "#0f766e",
  stocks: "#2563eb",
  funds: "#7c3aed",
  crypto: "#d97706",
  cash: "#059669",
  real_estate: "#dc2626",
  other: "#64748b",
};

export type TimeRange = "3m" | "6m" | "12m" | "all";

export interface AssetRecord {
  id: string;
  name: string;
  asset_class: AssetClass;
  notes: string | null;
  is_active: boolean;
}

export interface AssetSnapshotRecord {
  id: string;
  asset_id: string;
  recorded_on: string; // YYYY-MM-DD
  balance_cents: number;
  contribution_cents: number;
}

export interface NetWorthPoint {
  date: string; // YYYY-MM-DD
  totalBalanceCents: number;
  dayContributionCents: number;
}

export interface AssetClassBreakdown {
  assetClass: AssetClass;
  label: string;
  color: string;
  totalCents: number;
  sharePercent: number;
}

export interface NetWorthSummary {
  currentTotalCents: number;
  previousTotalCents: number | null;
  deltaCents: number | null;
  deltaPercent: number | null;
  breakdownByClass: AssetClassBreakdown[];
  latestSnapshotByAsset: Record<string, AssetSnapshotRecord>;
}
