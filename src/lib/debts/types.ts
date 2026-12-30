export type InstallmentStatus = "pending" | "paid";

export interface DebtRecord {
  id: string;
  name: string;
  category_id: string | null;
  installment_amount_cents: number;
  total_installments: number;
  first_due_date: string; // YYYY-MM-DD
}

export interface DebtInstallmentItem {
  id: string;
  debt_id: string;
  installment_number: number;
  due_date: string; // YYYY-MM-DD
  amount_cents: number;
  status: InstallmentStatus;
  paid_at: string | null;
}

export interface GeneratedInstallment {
  installment_number: number;
  due_date: string; // YYYY-MM-DD
  amount_cents: number;
  status: InstallmentStatus;
  paid_at: string | null;
}

export interface DebtProjection {
  debt: DebtRecord;
  installments: DebtInstallmentItem[];
  paidCount: number;
  remainingCount: number;
  totalCount: number;
  remainingBalanceCents: number;
  totalAmountCents: number;
  progressPercent: number;
  estimatedPayoffDate: string | null; // YYYY-MM-DD
  estimatedPayoffMonth: string | null; // YYYY-MM
  isPaidOff: boolean;
}

export interface ConsolidatedDebtSummary {
  activeDebtsCount: number;
  paidOffDebtsCount: number;
  totalRemainingBalanceCents: number;
  monthlyCommitmentCents: number;
  overallPayoffDate: string | null; // YYYY-MM-DD
  overallPayoffMonth: string | null; // YYYY-MM
  isDebtFree: boolean;
}
