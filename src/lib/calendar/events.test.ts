import { describe, expect, it } from "vitest";
import type {
  ProjectedRecurringExpense,
  TransactionRecord,
} from "@/lib/cashflow/types";
import type { DebtInstallmentItem } from "@/lib/debts/types";
import {
  buildMonthGrid,
  buildMonthlyCalendarEvents,
  computeDailySummary,
  filterCalendarEvents,
  groupEventsByDate,
} from "./events";

const transactions: TransactionRecord[] = [
  {
    id: "tx-sal",
    type: "income",
    description: "Salário",
    amount_cents: 500000,
    occurred_on: "2027-01-05",
    status: "settled",
    category_id: null,
    recurring_expense_id: null,
  },
  {
    id: "tx-mkt",
    type: "expense",
    description: "Mercado",
    amount_cents: 25000,
    occurred_on: "2027-01-05",
    status: "settled",
    category_id: null,
    recurring_expense_id: null,
  },
  {
    id: "tx-rent-linked",
    type: "expense",
    description: "Aluguel",
    amount_cents: 150000,
    occurred_on: "2027-01-10",
    status: "settled",
    category_id: null,
    recurring_expense_id: "rec-1",
  },
];

const projectedRecurring: ProjectedRecurringExpense[] = [
  {
    recurring: {
      id: "rec-1",
      type: "expense",
      description: "Aluguel",
      amount_cents: 150000,
      due_day: 10,
      is_active: true,
      start_date: "2026-01-01",
      category_id: null,
    },
    dueDate: "2027-01-10",
    amountCents: 150000,
    status: "settled",
    linkedTransactionId: "tx-rent-linked",
    isProjected: false,
  },
];

const debtInstallments: DebtInstallmentItem[] = [
  {
    id: "inst-1",
    debt_id: "debt-1",
    installment_number: 3,
    due_date: "2027-01-15",
    amount_cents: 40000,
    status: "pending",
    paid_at: null,
  },
];

describe("calendar events aggregator", () => {
  it("unifies income, one-time expense, recurring expense and debt installment without duplicating linked recurring", () => {
    const events = buildMonthlyCalendarEvents({
      year: 2027,
      month: 1,
      transactions,
      projectedRecurring,
      debtInstallments,
      debtNamesById: { "debt-1": "Notebook" },
    });

    expect(events).toHaveLength(4);
    expect(events.map((e) => e.kind)).toEqual([
      "income",
      "expense",
      "recurring",
      "debt_installment",
    ]);
    expect(events[3].title).toBe("Notebook (#3)");
  });

  it("filters events by kind", () => {
    const events = buildMonthlyCalendarEvents({
      year: 2027,
      month: 1,
      transactions,
      projectedRecurring,
      debtInstallments,
      debtNamesById: { "debt-1": "Notebook" },
    });

    const debtOnly = filterCalendarEvents(events, ["debt_installment"]);
    expect(debtOnly).toHaveLength(1);
    expect(debtOnly[0].date).toBe("2027-01-15");
  });

  it("groups events by date and computes daily inflows, outflows, and net delta", () => {
    const events = buildMonthlyCalendarEvents({
      year: 2027,
      month: 1,
      transactions,
      projectedRecurring,
      debtInstallments,
    });

    const grouped = groupEventsByDate(events);
    expect(grouped["2027-01-05"]).toHaveLength(2);

    const day5 = computeDailySummary(events, "2027-01-05");
    expect(day5.inflowsCents).toBe(500000);
    expect(day5.outflowsCents).toBe(25000);
    expect(day5.netCents).toBe(475000);

    const emptyDay = computeDailySummary(events, "2027-01-20");
    expect(emptyDay.events).toHaveLength(0);
    expect(emptyDay.netCents).toBe(0);
  });

  it("treats recurring income as an inflow event", () => {
    const events = buildMonthlyCalendarEvents({
      year: 2027,
      month: 2,
      transactions: [],
      projectedRecurring: [
        {
          recurring: {
            id: "rec-sal",
            type: "income",
            description: "Salário",
            amount_cents: 500000,
            due_day: 5,
            is_active: true,
            start_date: "2027-01-03",
            category_id: null,
          },
          dueDate: "2027-02-05",
          amountCents: 500000,
          status: "pending",
          linkedTransactionId: null,
          isProjected: true,
        },
      ],
      debtInstallments: [],
    });

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      kind: "recurring",
      direction: "inflow",
      date: "2027-02-05",
      isProjected: true,
    });
    const day5 = computeDailySummary(events, "2027-02-05");
    expect(day5.inflowsCents).toBe(500000);
    expect(day5.outflowsCents).toBe(0);
  });

  it("builds a Sunday-first padded month grid", () => {
    const grid = buildMonthGrid(2027, 1); // Jan 1, 2027 is Friday (index 5)
    expect(grid.length % 7).toBe(0);
    expect(grid[0]).toEqual({ date: null, day: null });
    expect(grid[5]).toEqual({ date: "2027-01-01", day: 1 });
    expect(grid.filter((c) => c.day !== null)).toHaveLength(31);
  });
});
