import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CreditCard,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { CalendarView } from "@/components/calendar/calendar-view";
import { AppShell } from "@/components/layout/app-shell";
import { cardClass } from "@/components/ui/styles";
import { formatCentsToBRL } from "@/lib/currency";
import { getDashboardData } from "@/lib/dashboard/queries";
import { formatDateBR, formatMonthLabelBR, parseYearMonth } from "@/lib/date";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard | MonitorFinanceiro",
};

export default async function DashboardPage() {
  const data = await getDashboardData();
  const monthLabel = formatMonthLabelBR(data.year, data.month);

  let overallPayoffLabel = "Livre de dívidas";
  if (data.debtSummary.overallPayoffMonth) {
    const parsed = parseYearMonth(data.debtSummary.overallPayoffMonth);
    overallPayoffLabel = formatMonthLabelBR(parsed.year, parsed.month);
  }

  return (
    <AppShell>
      <main className="px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <header>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Dashboard
            </h1>
            <p className="text-sm capitalize text-slate-600 dark:text-slate-400">
              Visão geral de {monthLabel}
            </p>
          </header>

          <section
            aria-label="Indicadores principais"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className={cardClass}>
              <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
                Saldo previsto do mês
                <Wallet className="h-5 w-5 text-teal-600" aria-hidden="true" />
              </div>
              <p
                className={`mt-2 text-xl font-bold tracking-tight sm:text-2xl ${
                  data.cashflowSummary.netBalance >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {formatCentsToBRL(data.cashflowSummary.netBalance)}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Entradas {formatCentsToBRL(data.cashflowSummary.incomeTotal)} ·
                Saídas {formatCentsToBRL(data.cashflowSummary.expenseTotal)}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
                Patrimônio atual
                <TrendingUp
                  className="h-5 w-5 text-teal-600"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {formatCentsToBRL(data.netWorthSummary.currentTotalCents)}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {data.netWorthSummary.deltaCents !== null ? (
                  <span
                    className={
                      data.netWorthSummary.deltaCents >= 0
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }
                  >
                    {data.netWorthSummary.deltaCents >= 0 ? "+" : ""}
                    {formatCentsToBRL(data.netWorthSummary.deltaCents)} vs
                    registro anterior
                  </span>
                ) : (
                  "Registre snapshots em Patrimônio"
                )}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
                Saldo devedor
                <CreditCard
                  className="h-5 w-5 text-red-500"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                {formatCentsToBRL(data.debtSummary.totalRemainingBalanceCents)}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {data.debtSummary.activeDebtsCount} dívida
                {data.debtSummary.activeDebtsCount === 1 ? "" : "s"} ativa
                {data.debtSummary.activeDebtsCount === 1 ? "" : "s"}
              </p>
            </div>

            <div className={cardClass}>
              <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
                Quitação geral
                <CalendarCheck2
                  className="h-5 w-5 text-teal-600"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-2 text-xl font-bold capitalize tracking-tight text-teal-700 sm:text-2xl dark:text-teal-400">
                {overallPayoffLabel}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {data.debtSummary.overallPayoffDate
                  ? `Última parcela em ${formatDateBR(data.debtSummary.overallPayoffDate)}`
                  : "Nenhuma parcela pendente"}
              </p>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className={cardClass} aria-labelledby="prox-divida-title">
              <div className="flex items-center justify-between">
                <h2
                  id="prox-divida-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Principais dívidas
                </h2>
                <Link
                  href="/dividas"
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Ver dívidas <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {data.topDebts.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {data.topDebts.map((debtItem) => (
                    <div
                      key={debtItem.debt.id}
                      className="space-y-1.5 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {debtItem.debt.name}
                        </p>
                        <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                          {debtItem.progressPercent}% pago
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Faltam {debtItem.remainingCount} parcela
                        {debtItem.remainingCount === 1 ? "" : "s"} · Restante:{" "}
                        {formatCentsToBRL(debtItem.remainingBalanceCents)}
                      </p>
                      {debtItem.estimatedPayoffDate && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Término previsto em{" "}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {formatDateBR(debtItem.estimatedPayoffDate)}
                          </strong>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Nenhuma dívida ativa no momento.
                </p>
              )}
            </section>

            <section className={cardClass} aria-labelledby="prox-eventos-title">
              <div className="flex items-center justify-between">
                <h2
                  id="prox-eventos-title"
                  className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white"
                >
                  <CalendarDays className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  Próximos vencimentos e eventos
                </h2>
                <Link
                  href="/calendario"
                  className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
                >
                  Calendário <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {data.upcomingEvents.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Nenhum evento previsto para o restante deste mês.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
                  {data.upcomingEvents.map((event) => (
                    <li
                      key={event.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-900 dark:text-white">
                          {event.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDateBR(event.date)}
                        </p>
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
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <section className={cardClass} aria-labelledby="dashboard-calendario-title">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="dashboard-calendario-title"
                className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white"
              >
                <CalendarDays className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Calendário do mês
              </h2>
              <Link
                href="/calendario"
                className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                Abrir calendário <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <CalendarView
              key={data.yearMonth}
              year={data.year}
              month={data.month}
              yearMonth={data.yearMonth}
              initialSelectedDate={data.todayDate}
              todayDate={data.todayDate}
              events={data.monthEvents}
            />
          </section>
        </div>
      </main>
    </AppShell>
  );
}
