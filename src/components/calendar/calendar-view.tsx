"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cardClass, primaryButtonClass } from "@/components/ui/styles";
import {
  buildMonthGrid,
  computeDailySummary,
  filterCalendarEvents,
  groupEventsByDate,
} from "@/lib/calendar/events";
import {
  CALENDAR_KIND_LABELS,
  type CalendarEvent,
  type CalendarEventKind,
} from "@/lib/calendar/types";
import { formatCentsToBRL } from "@/lib/currency";
import { formatDateBR } from "@/lib/date";

interface CalendarViewProps {
  year: number;
  month: number;
  yearMonth: string;
  initialSelectedDate: string;
  todayDate: string;
  events: CalendarEvent[];
}

const ALL_KINDS: CalendarEventKind[] = [
  "income",
  "expense",
  "recurring",
  "debt_installment",
];

const KIND_DOT_CLASS: Record<CalendarEventKind, string> = {
  income: "bg-emerald-500",
  expense: "bg-rose-500",
  recurring: "bg-amber-500",
  debt_installment: "bg-violet-500",
};

const KIND_BADGE_CLASS: Record<CalendarEventKind, string> = {
  income:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  expense: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300",
  recurring:
    "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
  debt_installment:
    "bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300",
};

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function CalendarView({
  year,
  month,
  yearMonth,
  initialSelectedDate,
  todayDate,
  events,
}: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate);
  const [enabledKinds, setEnabledKinds] =
    useState<CalendarEventKind[]>(ALL_KINDS);

  const filteredEvents = useMemo(
    () => filterCalendarEvents(events, enabledKinds),
    [events, enabledKinds]
  );

  const groupedByDate = useMemo(
    () => groupEventsByDate(filteredEvents),
    [filteredEvents]
  );

  const grid = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const dailySummary = useMemo(
    () => computeDailySummary(filteredEvents, selectedDate),
    [filteredEvents, selectedDate]
  );

  function toggleKind(kind: CalendarEventKind) {
    setEnabledKinds((prev) =>
      prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind]
    );
  }

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filtros por tipo de evento"
        className="flex flex-wrap gap-2"
      >
        {ALL_KINDS.map((kind) => {
          const active = enabledKinds.includes(kind);
          return (
            <button
              key={kind}
              type="button"
              onClick={() => toggleKind(kind)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-slate-300 bg-white text-slate-900 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  : "border-transparent bg-slate-200/70 text-slate-500 opacity-70 dark:bg-slate-900 dark:text-slate-500"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${KIND_DOT_CLASS[kind]}`}
                aria-hidden="true"
              />
              {CALENDAR_KIND_LABELS[kind]}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${cardClass} lg:col-span-2`} aria-label="Grade do mês">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
            {WEEKDAYS.map((weekday) => (
              <div key={weekday} className="py-1.5">
                {weekday}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {grid.map((cell, index) => {
              if (!cell.date || cell.day === null) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-14 rounded-lg bg-slate-50/50 sm:min-h-20 dark:bg-slate-950/30"
                    aria-hidden="true"
                  />
                );
              }

              const dayEvents = groupedByDate[cell.date] ?? [];
              const isSelected = cell.date === selectedDate;
              const isToday = cell.date === todayDate;
              const distinctKinds = Array.from(
                new Set(dayEvents.map((e) => e.kind))
              );

              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date!)}
                  aria-label={`${formatDateBR(cell.date)} (${dayEvents.length} eventos)`}
                  aria-pressed={isSelected}
                  className={`flex min-h-14 flex-col items-start justify-between rounded-lg border p-1.5 text-left transition sm:min-h-20 sm:p-2 ${
                    isSelected
                      ? "border-teal-600 bg-teal-50/70 ring-2 ring-teal-600/20 dark:border-teal-500 dark:bg-teal-950/40"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                      isToday
                        ? "bg-teal-700 text-white"
                        : "text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {cell.day}
                  </span>

                  {dayEvents.length > 0 && (
                    <div className="mt-1 flex w-full flex-wrap items-center gap-1">
                      {distinctKinds.map((kind) => (
                        <span
                          key={kind}
                          className={`h-2 w-2 rounded-full ${KIND_DOT_CLASS[kind]}`}
                          title={CALENDAR_KIND_LABELS[kind]}
                        />
                      ))}
                      {dayEvents.length > 1 && (
                        <span className="ml-auto hidden text-[10px] font-medium text-slate-500 sm:inline dark:text-slate-400">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className={cardClass} aria-labelledby="resumo-diario-title">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="resumo-diario-title"
                className="text-base font-semibold text-slate-900 dark:text-white"
              >
                {formatDateBR(selectedDate)}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dailySummary.events.length} evento
                {dailySummary.events.length === 1 ? "" : "s"} no dia
              </p>
            </div>
            <Link
              href={`/transacoes?mes=${yearMonth}&data=${selectedDate}#novo-lancamento-title`}
              className={primaryButtonClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Lançar
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/60">
            <div>
              <p className="text-slate-500 dark:text-slate-400">Entradas</p>
              <p className="mt-0.5 font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                {formatCentsToBRL(dailySummary.inflowsCents)}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Saídas</p>
              <p className="mt-0.5 font-semibold tabular-nums text-red-600 dark:text-red-400">
                {formatCentsToBRL(dailySummary.outflowsCents)}
              </p>
            </div>
            <div>
              <p className="text-slate-500 dark:text-slate-400">Saldo</p>
              <p
                className={`mt-0.5 font-semibold tabular-nums ${
                  dailySummary.netCents >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {formatCentsToBRL(dailySummary.netCents)}
              </p>
            </div>
          </div>

          {dailySummary.events.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
              Nenhum evento financeiro nesta data. Use o botão{" "}
              <strong>Lançar</strong> acima para registrar uma receita ou
              despesa neste dia.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-200 dark:divide-slate-800">
              {dailySummary.events.map((event) => (
                <li key={event.id} className="py-2.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-slate-900 dark:text-white">
                        {event.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span
                          className={`rounded-full px-2 py-0.5 font-medium ${KIND_BADGE_CLASS[event.kind]}`}
                        >
                          {CALENDAR_KIND_LABELS[event.kind]}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {event.status === "settled"
                            ? event.direction === "inflow"
                              ? "Recebido"
                              : "Pago"
                            : event.isProjected
                              ? "Previsto"
                              : "Pendente"}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 font-semibold tabular-nums ${
                        event.direction === "inflow"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {event.direction === "inflow" ? "+" : "-"}{" "}
                      {formatCentsToBRL(event.amountCents)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
