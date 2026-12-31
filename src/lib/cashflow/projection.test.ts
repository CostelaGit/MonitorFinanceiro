import { describe, expect, it } from "vitest";
import { computeMonthlySummary, projectRecurringExpenses } from "./projection";
import type {
  DebtInstallmentRecord,
  RecurringExpenseRecord,
  TransactionRecord,
} from "./types";

function recurring(
  overrides: Partial<RecurringExpenseRecord> = {}
): RecurringExpenseRecord {
  return {
    id: "rec-1",
    type: "expense",
    description: "Aluguel",
    amount_cents: 150000,
    due_day: 10,
    is_active: true,
    start_date: "2026-01-01",
    category_id: null,
    ...overrides,
  };
}

function tx(overrides: Partial<TransactionRecord> = {}): TransactionRecord {
  return {
    id: "tx-1",
    type: "expense",
    description: "Mercado",
    amount_cents: 10000,
    occurred_on: "2027-01-15",
    status: "pending",
    category_id: null,
    recurring_expense_id: null,
    ...overrides,
  };
}

describe("projectRecurringExpenses", () => {
  it("projects active recurring expenses on their due day", () => {
    const result = projectRecurringExpenses([recurring()], [], 2027, 1);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      dueDate: "2027-01-10",
      amountCents: 150000,
      status: "pending",
      isProjected: true,
      linkedTransactionId: null,
    });
  });

  it("clamps due day 31 to Feb 28 in a non-leap year", () => {
    const result = projectRecurringExpenses(
      [recurring({ due_day: 31 })],
      [],
      2027,
      2
    );
    expect(result[0].dueDate).toBe("2027-02-28");
  });

  it("clamps due day 31 to Feb 29 in a leap year", () => {
    const result = projectRecurringExpenses(
      [recurring({ due_day: 31, start_date: "2027-01-01" })],
      [],
      2028,
      2
    );
    expect(result[0].dueDate).toBe("2028-02-29");
  });

  it("does not project paused recurring expenses", () => {
    const result = projectRecurringExpenses(
      [recurring({ is_active: false })],
      [],
      2027,
      1
    );
    expect(result).toHaveLength(0);
  });

  it("does not project before the start month", () => {
    const result = projectRecurringExpenses(
      [recurring({ start_date: "2027-03-05" })],
      [],
      2027,
      2
    );
    expect(result).toHaveLength(0);
    expect(
      projectRecurringExpenses(
        [recurring({ start_date: "2027-03-05" })],
        [],
        2027,
        3
      )
    ).toHaveLength(1);
  });

  it("uses the linked transaction instead of duplicating the projection", () => {
    const linked = tx({
      id: "tx-rent",
      description: "Aluguel",
      amount_cents: 140000,
      occurred_on: "2027-01-09",
      status: "settled",
      recurring_expense_id: "rec-1",
    });
    const result = projectRecurringExpenses([recurring()], [linked], 2027, 1);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      dueDate: "2027-01-09",
      amountCents: 140000,
      status: "settled",
      isProjected: false,
      linkedTransactionId: "tx-rent",
    });
  });

  it("keeps recorded history for a paused recurring expense", () => {
    const linked = tx({
      id: "tx-old",
      occurred_on: "2027-01-10",
      status: "settled",
      recurring_expense_id: "rec-1",
      amount_cents: 150000,
    });
    const paused = recurring({ is_active: false });
    expect(projectRecurringExpenses([paused], [linked], 2027, 1)).toHaveLength(
      1
    );
    expect(projectRecurringExpenses([paused], [linked], 2027, 2)).toHaveLength(
      0
    );
  });
});

describe("computeMonthlySummary", () => {
  it("sums income, one-time, recurring and debt installments without double counting", () => {
    const transactions: TransactionRecord[] = [
      tx({
        id: "salary",
        type: "income",
        amount_cents: 500000,
        occurred_on: "2027-01-05",
        status: "settled",
      }),
      tx({
        id: "freela",
        type: "income",
        amount_cents: 100000,
        occurred_on: "2027-01-20",
        status: "pending",
      }),
      tx({
        id: "market",
        amount_cents: 30000,
        occurred_on: "2027-01-12",
        status: "settled",
      }),
      tx({
        id: "rent-paid",
        amount_cents: 150000,
        occurred_on: "2027-01-10",
        status: "settled",
        recurring_expense_id: "rec-1",
      }),
      tx({
        id: "other-month",
        amount_cents: 99999,
        occurred_on: "2027-02-01",
      }),
    ];
    const recurrings = [
      recurring(),
      recurring({ id: "rec-2", description: "Internet", amount_cents: 10000, due_day: 20 }),
    ];
    const debtInstallments: DebtInstallmentRecord[] = [
      {
        id: "inst-1",
        debt_id: "debt-1",
        due_date: "2027-01-15",
        amount_cents: 40000,
        status: "paid",
      },
      {
        id: "inst-2",
        debt_id: "debt-2",
        due_date: "2027-01-25",
        amount_cents: 20000,
        status: "pending",
      },
    ];

    const projectedRecurring = projectRecurringExpenses(
      recurrings,
      transactions,
      2027,
      1
    );
    const summary = computeMonthlySummary({
      year: 2027,
      month: 1,
      transactions,
      projectedRecurring,
      debtInstallments,
    });

    expect(summary).toEqual({
      incomeTotal: 600000,
      incomeReceived: 500000,
      recurringIncome: 0,
      oneTimeExpenses: 30000,
      recurringExpenses: 160000,
      debtInstallments: 60000,
      expenseTotal: 250000,
      expensePaid: 220000,
      netBalance: 350000,
      realizedBalance: 280000,
    });
  });

  it("includes recurring income (projected and settled) in incomeTotal without double counting", () => {
    const recurringIncomeRule = recurring({
      id: "rec-sal",
      type: "income",
      description: "Salário",
      amount_cents: 500000,
      due_day: 5,
      start_date: "2027-01-03",
    });
    const linkedJan = tx({
      id: "tx-sal-jan",
      type: "income",
      description: "Salário",
      amount_cents: 500000,
      occurred_on: "2027-01-03",
      status: "settled",
      recurring_expense_id: "rec-sal",
    });

    const janProjected = projectRecurringExpenses(
      [recurringIncomeRule],
      [linkedJan],
      2027,
      1
    );
    expect(janProjected).toHaveLength(1);
    expect(janProjected[0]).toMatchObject({
      dueDate: "2027-01-03",
      status: "settled",
      isProjected: false,
    });

    const janSummary = computeMonthlySummary({
      year: 2027,
      month: 1,
      transactions: [linkedJan],
      projectedRecurring: janProjected,
    });
    expect(janSummary.incomeTotal).toBe(500000);
    expect(janSummary.incomeReceived).toBe(500000);
    expect(janSummary.recurringIncome).toBe(500000);
    expect(janSummary.expenseTotal).toBe(0);

    const febProjected = projectRecurringExpenses(
      [recurringIncomeRule],
      [linkedJan],
      2027,
      2
    );
    expect(febProjected[0]).toMatchObject({
      dueDate: "2027-02-05",
      status: "pending",
      isProjected: true,
    });

    const febSummary = computeMonthlySummary({
      year: 2027,
      month: 2,
      transactions: [],
      projectedRecurring: febProjected,
    });
    expect(febSummary.incomeTotal).toBe(500000);
    expect(febSummary.incomeReceived).toBe(0);
    expect(febSummary.recurringIncome).toBe(500000);
  });

  it("returns zeros for an empty month", () => {
    const summary = computeMonthlySummary({
      year: 2027,
      month: 1,
      transactions: [],
      projectedRecurring: [],
    });
    expect(summary.expenseTotal).toBe(0);
    expect(summary.netBalance).toBe(0);
    expect(summary.realizedBalance).toBe(0);
  });
});
