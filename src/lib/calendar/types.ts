export type CalendarEventKind =
  | "income"
  | "expense"
  | "recurring"
  | "debt_installment";

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  kind: CalendarEventKind;
  title: string;
  amountCents: number;
  direction: "inflow" | "outflow";
  status: "pending" | "settled";
  isProjected?: boolean;
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  events: CalendarEvent[];
  inflowsCents: number;
  outflowsCents: number;
  netCents: number;
}

export interface CalendarGridCell {
  date: string | null; // YYYY-MM-DD
  day: number | null;
}

export const CALENDAR_KIND_LABELS: Record<CalendarEventKind, string> = {
  income: "Receitas",
  expense: "Despesas pontuais",
  recurring: "Despesas recorrentes",
  debt_installment: "Parcelas de dívidas",
};
