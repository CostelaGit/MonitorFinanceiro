import { CalendarCheck2, CheckCircle2, CreditCard, Layers } from "lucide-react";
import { cardClass } from "@/components/ui/styles";
import { formatCentsToBRL } from "@/lib/currency";
import { formatDateBR, formatMonthLabelBR, parseYearMonth } from "@/lib/date";
import type { ConsolidatedDebtSummary } from "@/lib/debts/types";

export function DebtSummaryCards({
  summary,
}: {
  summary: ConsolidatedDebtSummary;
}) {
  let payoffTitle = "Livre de dívidas";
  let payoffDetail = "Nenhuma parcela pendente no momento.";

  if (summary.overallPayoffMonth && summary.overallPayoffDate) {
    const { year, month } = parseYearMonth(summary.overallPayoffMonth);
    payoffTitle = formatMonthLabelBR(year, month);
    payoffDetail = `Última parcela prevista em ${formatDateBR(summary.overallPayoffDate)}`;
  }

  return (
    <section
      aria-label="Resumo consolidado de dívidas"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className={cardClass}>
        <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
          Saldo devedor total
          <CreditCard className="h-5 w-5 text-red-500" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {formatCentsToBRL(summary.totalRemainingBalanceCents)}
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Soma de todas as parcelas pendentes
        </p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
          Comprometimento mensal
          <Layers className="h-5 w-5 text-amber-600" aria-hidden="true" />
        </div>
        <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {formatCentsToBRL(summary.monthlyCommitmentCents)}
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Parcela mensal das dívidas ativas
        </p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
          Previsão de término geral
          <CalendarCheck2
            className="h-5 w-5 text-teal-600"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 text-xl font-bold capitalize tracking-tight text-teal-700 sm:text-2xl dark:text-teal-400">
          {payoffTitle}
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {payoffDetail}
        </p>
      </div>

      <div className={cardClass}>
        <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
          Status das dívidas
          <CheckCircle2
            className="h-5 w-5 text-emerald-600"
            aria-hidden="true"
          />
        </div>
        <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
          {summary.activeDebtsCount} ativa{summary.activeDebtsCount === 1 ? "" : "s"}
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {summary.paidOffDebtsCount} quitada{summary.paidOffDebtsCount === 1 ? "" : "s"}
        </p>
      </div>
    </section>
  );
}
