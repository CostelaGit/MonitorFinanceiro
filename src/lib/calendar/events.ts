import type {
  ProjectedRecurringExpense,
  TransactionRecord,
} from "@/lib/cashflow/types";
import { formatISODate, getDaysInMonth, parseISODate } from "@/lib/date";
import type { DebtInstallmentItem } from "@/lib/debts/types";
import type {
  CalendarEvent,
  CalendarEventKind,
  CalendarGridCell,
  DailySummary,
} from "./types";

function isInMonth(dateStr: string, year: number, month: number): boolean {
  const parsed = parseISODate(dateStr);
  return parsed.year === year && parsed.month === month;
}

/**
 * Unifies income, one-time expenses, projected/settled recurring expenses, and
 * debt installments for a target month into CalendarEvent items keyed by YYYY-MM-DD.
 */
export function buildMonthlyCalendarEvents(input: {
  year: number;
  month: number;
  transactions: TransactionRecord[];
  projectedRecurring: ProjectedRecurringExpense[];
  debtInstallments: DebtInstallmentItem[];
  debtNamesById?: Record<string, string>;
}): CalendarEvent[] {
  const {
    year,
    month,
    transactions,
    projectedRecurring,
    debtInstallments,
    debtNamesById = {},
  } = input;

  const linkedRecurringTxIds = new Set(
    projectedRecurring
      .map((p) => p.linkedTransactionId)
      .filter((id): id is string => id !== null)
  );

  const events: CalendarEvent[] = [];

  for (const t of transactions) {
    if (!isInMonth(t.occurred_on, year, month)) continue;
    if (linkedRecurringTxIds.has(t.id)) continue;

    events.push({
      id: `tx-${t.id}`,
      date: t.occurred_on,
      kind: t.type === "income" ? "income" : "expense",
      title: t.description,
      amountCents: t.amount_cents,
      direction: t.type === "income" ? "inflow" : "outflow",
      status: t.status,
    });
  }

  for (const p of projectedRecurring) {
    events.push({
      id: `rec-${p.recurring.id}-${p.dueDate}`,
      date: p.dueDate,
      kind: "recurring",
      title: p.recurring.description,
      amountCents: p.amountCents,
      direction: p.recurring.type === "income" ? "inflow" : "outflow",
      status: p.status,
      isProjected: p.isProjected,
    });
  }

  for (const inst of debtInstallments) {
    if (!isInMonth(inst.due_date, year, month)) continue;
    const debtName = debtNamesById[inst.debt_id] ?? "Dívida";
    events.push({
      id: `debt-${inst.id}`,
      date: inst.due_date,
      kind: "debt_installment",
      title: `${debtName} (#${inst.installment_number})`,
      amountCents: inst.amount_cents,
      direction: "outflow",
      status: inst.status === "paid" ? "settled" : "pending",
    });
  }

  return events.sort((a, b) => a.date.localeCompare(b.date));
}

export function filterCalendarEvents(
  events: CalendarEvent[],
  enabledKinds: readonly CalendarEventKind[]
): CalendarEvent[] {
  const allowed = new Set(enabledKinds);
  return events.filter((event) => allowed.has(event.kind));
}

export function groupEventsByDate(
  events: CalendarEvent[]
): Record<string, CalendarEvent[]> {
  const grouped: Record<string, CalendarEvent[]> = {};
  for (const event of events) {
    if (!grouped[event.date]) {
      grouped[event.date] = [];
    }
    grouped[event.date].push(event);
  }
  return grouped;
}

export function computeDailySummary(
  events: CalendarEvent[],
  date: string
): DailySummary {
  const dayEvents = events.filter((event) => event.date === date);
  let inflowsCents = 0;
  let outflowsCents = 0;

  for (const event of dayEvents) {
    if (event.direction === "inflow") {
      inflowsCents += event.amountCents;
    } else {
      outflowsCents += event.amountCents;
    }
  }

  return {
    date,
    events: dayEvents,
    inflowsCents,
    outflowsCents,
    netCents: inflowsCents - outflowsCents,
  };
}

/**
 * Builds a Sunday-first monthly calendar grid padded with empty cells to full weeks.
 */
export function buildMonthGrid(year: number, month: number): CalendarGridCell[] {
  const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const daysInMonth = getDaysInMonth(year, month);
  const cells: CalendarGridCell[] = [];

  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ date: null, day: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    cells.push({
      date: formatISODate({ year, month, day }),
      day,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null });
  }

  return cells;
}
