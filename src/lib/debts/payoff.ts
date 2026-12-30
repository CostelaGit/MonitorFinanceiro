import { addMonths, parseISODate, formatYearMonth } from "@/lib/date";
import type {
  ConsolidatedDebtSummary,
  DebtInstallmentItem,
  DebtProjection,
  DebtRecord,
  GeneratedInstallment,
} from "./types";

export interface GenerateScheduleInput {
  totalInstallments: number;
  installmentAmountCents: number;
  firstDueDate: string; // YYYY-MM-DD
  initialPaidCount?: number;
  paidAtISO?: string;
}

/**
 * Generates N monthly installment rows starting at firstDueDate.
 * The first initialPaidCount installments are marked as "paid".
 */
export function generateInstallmentSchedule(
  input: GenerateScheduleInput
): GeneratedInstallment[] {
  const {
    totalInstallments,
    installmentAmountCents,
    firstDueDate,
    initialPaidCount = 0,
    paidAtISO = new Date().toISOString(),
  } = input;

  if (!Number.isInteger(totalInstallments) || totalInstallments < 1) {
    throw new RangeError("totalInstallments must be at least 1");
  }
  if (!Number.isInteger(installmentAmountCents) || installmentAmountCents <= 0) {
    throw new RangeError("installmentAmountCents must be positive");
  }
  if (
    !Number.isInteger(initialPaidCount) ||
    initialPaidCount < 0 ||
    initialPaidCount > totalInstallments
  ) {
    throw new RangeError(
      "initialPaidCount must be between 0 and totalInstallments"
    );
  }

  const schedule: GeneratedInstallment[] = [];
  for (let i = 0; i < totalInstallments; i++) {
    const number = i + 1;
    const isPaid = number <= initialPaidCount;
    schedule.push({
      installment_number: number,
      due_date: addMonths(firstDueDate, i),
      amount_cents: installmentAmountCents,
      status: isPaid ? "paid" : "pending",
      paid_at: isPaid ? paidAtISO : null,
    });
  }
  return schedule;
}

/**
 * Computes remaining installments, outstanding balance, progress, and
 * estimated payoff date (latest pending installment due date) for one debt.
 */
export function computeDebtProjection(
  debt: DebtRecord,
  installments: DebtInstallmentItem[]
): DebtProjection {
  const sorted = [...installments].sort(
    (a, b) => a.installment_number - b.installment_number
  );

  let paidCount = 0;
  let remainingCount = 0;
  let remainingBalanceCents = 0;
  let totalAmountCents = 0;
  let latestPendingDate: string | null = null;

  for (const item of sorted) {
    totalAmountCents += item.amount_cents;
    if (item.status === "paid") {
      paidCount += 1;
    } else {
      remainingCount += 1;
      remainingBalanceCents += item.amount_cents;
      if (latestPendingDate === null || item.due_date > latestPendingDate) {
        latestPendingDate = item.due_date;
      }
    }
  }

  const totalCount = sorted.length || debt.total_installments;
  const progressPercent =
    totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 100;

  let estimatedPayoffMonth: string | null = null;
  if (latestPendingDate) {
    const parsed = parseISODate(latestPendingDate);
    estimatedPayoffMonth = formatYearMonth(parsed.year, parsed.month);
  }

  return {
    debt,
    installments: sorted,
    paidCount,
    remainingCount,
    totalCount,
    remainingBalanceCents,
    totalAmountCents,
    progressPercent,
    estimatedPayoffDate: latestPendingDate,
    estimatedPayoffMonth,
    isPaidOff: remainingCount === 0,
  };
}

/**
 * Aggregates all debt projections into a consolidated debt-free summary.
 */
export function computeConsolidatedDebtSummary(
  projections: DebtProjection[]
): ConsolidatedDebtSummary {
  let activeDebtsCount = 0;
  let paidOffDebtsCount = 0;
  let totalRemainingBalanceCents = 0;
  let monthlyCommitmentCents = 0;
  let overallPayoffDate: string | null = null;

  for (const projection of projections) {
    if (projection.isPaidOff) {
      paidOffDebtsCount += 1;
      continue;
    }

    activeDebtsCount += 1;
    totalRemainingBalanceCents += projection.remainingBalanceCents;
    monthlyCommitmentCents += projection.debt.installment_amount_cents;

    if (
      projection.estimatedPayoffDate &&
      (overallPayoffDate === null ||
        projection.estimatedPayoffDate > overallPayoffDate)
    ) {
      overallPayoffDate = projection.estimatedPayoffDate;
    }
  }

  let overallPayoffMonth: string | null = null;
  if (overallPayoffDate) {
    const parsed = parseISODate(overallPayoffDate);
    overallPayoffMonth = formatYearMonth(parsed.year, parsed.month);
  }

  return {
    activeDebtsCount,
    paidOffDebtsCount,
    totalRemainingBalanceCents,
    monthlyCommitmentCents,
    overallPayoffDate,
    overallPayoffMonth,
    isDebtFree: activeDebtsCount === 0,
  };
}
