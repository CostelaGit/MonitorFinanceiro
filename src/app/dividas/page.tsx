import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { createDebtAction } from "@/app/dividas/actions";
import { DebtCreateForm } from "@/components/debts/debt-form";
import { DebtList } from "@/components/debts/debt-list";
import { DebtSummaryCards } from "@/components/debts/debt-summary-cards";
import { cardClass } from "@/components/ui/styles";
import { getTodayISODate } from "@/lib/date";
import {
  computeConsolidatedDebtSummary,
  computeDebtProjection,
} from "@/lib/debts/payoff";
import { getDebtsPageData } from "@/lib/debts/queries";
import type { DebtInstallmentItem } from "@/lib/debts/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dívidas e Quitação | MonitorFinanceiro",
};

export default async function DividasPage() {
  const data = await getDebtsPageData();

  const installmentsByDebt = new Map<string, DebtInstallmentItem[]>();
  for (const item of data.installments) {
    const list = installmentsByDebt.get(item.debt_id) ?? [];
    list.push(item);
    installmentsByDebt.set(item.debt_id, list);
  }

  const projections = data.debts.map((debt) =>
    computeDebtProjection(debt, installmentsByDebt.get(debt.id) ?? [])
  );
  const summary = computeConsolidatedDebtSummary(projections);

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" /> Dashboard
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dívidas e Previsão de Quitação
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Acompanhe parcelas pagas, saldo devedor e quando cada dívida será
            finalizada.
          </p>
        </header>

        <DebtSummaryCards summary={summary} />

        <div className="grid gap-6 lg:grid-cols-3">
          <section
            className={`${cardClass} lg:col-span-2`}
            aria-labelledby="dividas-lista-title"
          >
            <h2
              id="dividas-lista-title"
              className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
            >
              Suas dívidas
            </h2>
            <DebtList projections={projections} categories={data.categories} />
          </section>

          <section className={cardClass} aria-labelledby="nova-divida-title">
            <h2
              id="nova-divida-title"
              className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
            >
              Nova dívida parcelada
            </h2>
            <DebtCreateForm
              action={createDebtAction}
              categories={data.categories}
              defaults={{
                name: "",
                installmentAmount: "",
                totalInstallments: "12",
                initialPaidCount: "0",
                firstDueDate: getTodayISODate(),
                categoryId: "",
              }}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
