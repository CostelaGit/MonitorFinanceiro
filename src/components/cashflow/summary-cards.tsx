import { ArrowDownCircle, ArrowUpCircle, Scale, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { cardClass } from "@/components/ui/styles";
import type { MonthlySummary } from "@/lib/cashflow/types";
import { formatCentsToBRL } from "@/lib/currency";

function balanceColor(value: number) {
  if (value > 0) return "text-emerald-700 dark:text-emerald-400";
  if (value < 0) return "text-red-600 dark:text-red-400";
  return "text-slate-900 dark:text-white";
}

function Card({
  title,
  icon,
  value,
  valueClass,
  children,
}: {
  title: string;
  icon: ReactNode;
  value: string;
  valueClass?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cardClass}>
      <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
        {title}
        {icon}
      </div>
      <p className={`mt-2 text-xl font-bold tracking-tight sm:text-2xl ${valueClass ?? "text-slate-900 dark:text-white"}`}>
        {value}
      </p>
      {children && (
        <div className="mt-2 space-y-0.5 text-xs text-slate-500 dark:text-slate-400">
          {children}
        </div>
      )}
    </div>
  );
}

export function SummaryCards({ summary }: { summary: MonthlySummary }) {
  return (
    <section aria-label="Resumo do mês" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Card
        title="Receitas"
        icon={<ArrowUpCircle className="h-5 w-5 text-emerald-600" aria-hidden="true" />}
        value={formatCentsToBRL(summary.incomeTotal)}
      >
        <p>Recebido: {formatCentsToBRL(summary.incomeReceived)}</p>
        {summary.recurringIncome > 0 && (
          <p>Recorrentes: {formatCentsToBRL(summary.recurringIncome)}</p>
        )}
      </Card>
      <Card
        title="Despesas"
        icon={<ArrowDownCircle className="h-5 w-5 text-red-500" aria-hidden="true" />}
        value={formatCentsToBRL(summary.expenseTotal)}
      >
        <p>Pontuais: {formatCentsToBRL(summary.oneTimeExpenses)}</p>
        <p>Recorrentes: {formatCentsToBRL(summary.recurringExpenses)}</p>
        <p>Parcelas de dívidas: {formatCentsToBRL(summary.debtInstallments)}</p>
      </Card>
      <Card
        title="Saldo previsto"
        icon={<Scale className="h-5 w-5 text-slate-500" aria-hidden="true" />}
        value={formatCentsToBRL(summary.netBalance)}
        valueClass={balanceColor(summary.netBalance)}
      >
        <p>Receitas menos todas as despesas do mês</p>
      </Card>
      <Card
        title="Saldo realizado"
        icon={<Wallet className="h-5 w-5 text-teal-600" aria-hidden="true" />}
        value={formatCentsToBRL(summary.realizedBalance)}
        valueClass={balanceColor(summary.realizedBalance)}
      >
        <p>Pago: {formatCentsToBRL(summary.expensePaid)}</p>
      </Card>
    </section>
  );
}
