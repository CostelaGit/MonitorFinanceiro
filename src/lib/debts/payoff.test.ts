import { describe, expect, it } from "vitest";
import {
  computeConsolidatedDebtSummary,
  computeDebtProjection,
  generateInstallmentSchedule,
} from "./payoff";
import type { DebtInstallmentItem, DebtRecord } from "./types";

function makeDebt(overrides: Partial<DebtRecord> = {}): DebtRecord {
  return {
    id: "debt-1",
    name: "Notebook",
    category_id: null,
    installment_amount_cents: 40000,
    total_installments: 12,
    first_due_date: "2027-01-15",
    ...overrides,
  };
}

function toItems(
  debtId: string,
  schedule: ReturnType<typeof generateInstallmentSchedule>
): DebtInstallmentItem[] {
  return schedule.map((item) => ({
    id: `${debtId}-${item.installment_number}`,
    debt_id: debtId,
    ...item,
  }));
}

describe("generateInstallmentSchedule", () => {
  it("generates N installments and marks initialPaidCount as paid", () => {
    const schedule = generateInstallmentSchedule({
      totalInstallments: 12,
      installmentAmountCents: 40000,
      firstDueDate: "2027-01-15",
      initialPaidCount: 2,
      paidAtISO: "2026-12-30T00:00:00.000Z",
    });

    expect(schedule).toHaveLength(12);
    expect(schedule.filter((s) => s.status === "paid")).toHaveLength(2);
    expect(schedule.filter((s) => s.status === "pending")).toHaveLength(10);
    expect(schedule[0].due_date).toBe("2027-01-15");
    expect(schedule[11].due_date).toBe("2027-12-15");
  });

  it("rejects invalid installment counts or amounts", () => {
    expect(() =>
      generateInstallmentSchedule({
        totalInstallments: 0,
        installmentAmountCents: 1000,
        firstDueDate: "2027-01-10",
      })
    ).toThrow();
    expect(() =>
      generateInstallmentSchedule({
        totalInstallments: 3,
        installmentAmountCents: 1000,
        firstDueDate: "2027-01-10",
        initialPaidCount: 4,
      })
    ).toThrow();
  });
});

describe("computeDebtProjection", () => {
  it("computes remaining balance, progress, and payoff date with initial paid installments", () => {
    const debt = makeDebt();
    const items = toItems(
      debt.id,
      generateInstallmentSchedule({
        totalInstallments: 12,
        installmentAmountCents: 40000,
        firstDueDate: "2027-01-15",
        initialPaidCount: 2,
      })
    );

    const projection = computeDebtProjection(debt, items);

    expect(projection.paidCount).toBe(2);
    expect(projection.remainingCount).toBe(10);
    expect(projection.remainingBalanceCents).toBe(400000);
    expect(projection.progressPercent).toBe(17);
    expect(projection.estimatedPayoffDate).toBe("2027-12-15");
    expect(projection.estimatedPayoffMonth).toBe("2027-12");
    expect(projection.isPaidOff).toBe(false);
  });

  it("marks debt as paid off when all installments are paid", () => {
    const debt = makeDebt({ total_installments: 3 });
    const items = toItems(
      debt.id,
      generateInstallmentSchedule({
        totalInstallments: 3,
        installmentAmountCents: 40000,
        firstDueDate: "2027-01-15",
        initialPaidCount: 3,
      })
    );

    const projection = computeDebtProjection(debt, items);
    expect(projection.isPaidOff).toBe(true);
    expect(projection.remainingCount).toBe(0);
    expect(projection.remainingBalanceCents).toBe(0);
    expect(projection.progressPercent).toBe(100);
    expect(projection.estimatedPayoffDate).toBeNull();
    expect(projection.estimatedPayoffMonth).toBeNull();
  });
});

describe("computeConsolidatedDebtSummary", () => {
  it("picks the latest payoff date across multiple active debts", () => {
    const debtA = makeDebt({
      id: "debt-a",
      name: "Dívida A",
      installment_amount_cents: 30000,
      total_installments: 6,
      first_due_date: "2027-01-10",
    });
    const debtB = makeDebt({
      id: "debt-b",
      name: "Dívida B",
      installment_amount_cents: 50000,
      total_installments: 14,
      first_due_date: "2027-01-20",
    });
    const debtPaid = makeDebt({
      id: "debt-c",
      name: "Quitada",
      installment_amount_cents: 20000,
      total_installments: 2,
      first_due_date: "2026-11-10",
    });

    const projA = computeDebtProjection(
      debtA,
      toItems(
        debtA.id,
        generateInstallmentSchedule({
          totalInstallments: 6,
          installmentAmountCents: 30000,
          firstDueDate: "2027-01-10",
        })
      )
    );
    const projB = computeDebtProjection(
      debtB,
      toItems(
        debtB.id,
        generateInstallmentSchedule({
          totalInstallments: 14,
          installmentAmountCents: 50000,
          firstDueDate: "2027-01-20",
        })
      )
    );
    const projPaid = computeDebtProjection(
      debtPaid,
      toItems(
        debtPaid.id,
        generateInstallmentSchedule({
          totalInstallments: 2,
          installmentAmountCents: 20000,
          firstDueDate: "2026-11-10",
          initialPaidCount: 2,
        })
      )
    );

    const summary = computeConsolidatedDebtSummary([projA, projB, projPaid]);

    expect(summary.activeDebtsCount).toBe(2);
    expect(summary.paidOffDebtsCount).toBe(1);
    expect(summary.monthlyCommitmentCents).toBe(80000);
    expect(summary.totalRemainingBalanceCents).toBe(6 * 30000 + 14 * 50000);
    expect(summary.overallPayoffDate).toBe("2028-02-20");
    expect(summary.overallPayoffMonth).toBe("2028-02");
    expect(summary.isDebtFree).toBe(false);
  });

  it("returns debt-free state when no active debts remain", () => {
    const summary = computeConsolidatedDebtSummary([]);
    expect(summary).toEqual({
      activeDebtsCount: 0,
      paidOffDebtsCount: 0,
      totalRemainingBalanceCents: 0,
      monthlyCommitmentCents: 0,
      overallPayoffDate: null,
      overallPayoffMonth: null,
      isDebtFree: true,
    });
  });
});
