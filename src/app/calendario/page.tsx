import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CalendarView } from "@/components/calendar/calendar-view";
import { MonthNav } from "@/components/cashflow/month-nav";
import { buildMonthlyCalendarEvents } from "@/lib/calendar/events";
import { getCalendarMonthData } from "@/lib/calendar/queries";
import { projectRecurringExpenses } from "@/lib/cashflow/projection";
import {
  formatISODate,
  formatYearMonth,
  getTodayISODate,
  resolveYearMonthParam,
} from "@/lib/date";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Calendário Financeiro | MonitorFinanceiro",
};

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const now = new Date();
  const { year, month } = resolveYearMonthParam(params.mes, now);
  const isCurrentMonth =
    year === now.getFullYear() && month === now.getMonth() + 1;
  const yearMonth = formatYearMonth(year, month);
  const todayDate = getTodayISODate(now);
  const initialSelectedDate = isCurrentMonth
    ? todayDate
    : formatISODate({ year, month, day: 1 });

  const data = await getCalendarMonthData(year, month);
  const projectedRecurring = projectRecurringExpenses(
    data.recurringExpenses,
    data.transactions,
    year,
    month
  );
  const events = buildMonthlyCalendarEvents({
    year,
    month,
    transactions: data.transactions,
    projectedRecurring,
    debtInstallments: data.debtInstallments,
    debtNamesById: data.debtNamesById,
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Dashboard
            </Link>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Calendário Financeiro
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Visualize entradas, gastos, contas recorrentes e parcelas de
              dívidas por dia.
            </p>
          </div>
          <MonthNav
            year={year}
            month={month}
            basePath="/calendario"
            isCurrentMonth={isCurrentMonth}
          />
        </header>

        <CalendarView
          key={yearMonth}
          year={year}
          month={month}
          yearMonth={yearMonth}
          initialSelectedDate={initialSelectedDate}
          todayDate={todayDate}
          events={events}
        />
      </div>
    </main>
  );
}
