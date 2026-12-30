import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  createCategoryAction,
  createRecurringExpenseAction,
  createTransactionAction,
} from "@/app/transacoes/actions";
import { CategoryForm } from "@/components/cashflow/category-form";
import { CategoryList } from "@/components/cashflow/category-list";
import { MonthNav } from "@/components/cashflow/month-nav";
import { RecurringForm } from "@/components/cashflow/recurring-form";
import { RecurringList } from "@/components/cashflow/recurring-list";
import { SummaryCards } from "@/components/cashflow/summary-cards";
import { TransactionForm } from "@/components/cashflow/transaction-form";
import { TransactionList } from "@/components/cashflow/transaction-list";
import { cardClass } from "@/components/ui/styles";
import {
  computeMonthlySummary,
  projectRecurringExpenses,
} from "@/lib/cashflow/projection";
import { getCashflowMonthData } from "@/lib/cashflow/queries";
import {
  formatISODate,
  formatYearMonth,
  getTodayISODate,
  isValidISODate,
  resolveYearMonthParam,
} from "@/lib/date";

export const metadata = {
  title: "Transações | MonitorFinanceiro",
};

export default async function TransacoesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const now = new Date();
  const { year, month } = resolveYearMonthParam(params.mes, now);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
  const yearMonth = formatYearMonth(year, month);
  const dateParam = Array.isArray(params.data) ? params.data[0] : params.data;
  const fallbackDate = isCurrentMonth
    ? getTodayISODate(now)
    : formatISODate({ year, month, day: 1 });
  const defaultDate =
    dateParam && isValidISODate(dateParam) ? dateParam : fallbackDate;

  const data = await getCashflowMonthData(year, month);
  const projected = projectRecurringExpenses(
    data.recurringExpenses,
    data.transactions,
    year,
    month
  );
  const summary = computeMonthlySummary({
    year,
    month,
    transactions: data.transactions,
    projectedRecurring: projected,
    debtInstallments: data.debtInstallments,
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
              Transações
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Receitas, despesas pontuais e contas recorrentes do mês.
            </p>
          </div>
          <MonthNav
            year={year}
            month={month}
            basePath="/transacoes"
            isCurrentMonth={isCurrentMonth}
          />
        </header>

        <SummaryCards summary={summary} />

        <div className="grid gap-6 lg:grid-cols-3">
          <section className={`${cardClass} lg:col-span-2`} aria-labelledby="lancamentos-title">
            <h2 id="lancamentos-title" className="text-base font-semibold text-slate-900 dark:text-white">
              Lançamentos do mês
            </h2>
            <div className="mt-2">
              <TransactionList transactions={data.transactions} categories={data.categories} />
            </div>
          </section>

          <section className={cardClass} aria-labelledby="novo-lancamento-title">
            <h2 id="novo-lancamento-title" className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
              Novo lançamento
            </h2>
            <TransactionForm
              key={yearMonth}
              action={createTransactionAction}
              categories={data.categories}
              idPrefix="new-tx"
              submitLabel="Adicionar lançamento"
              defaults={{
                type: "expense",
                description: "",
                amount: "",
                occurredOn: defaultDate,
                categoryId: "",
                status: "pending",
              }}
            />
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className={`${cardClass} lg:col-span-2`} aria-labelledby="recorrentes-title">
            <h2 id="recorrentes-title" className="text-base font-semibold text-slate-900 dark:text-white">
              Despesas recorrentes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Contas mensais projetadas automaticamente. Pausar uma conta interrompe as projeções
              futuras sem apagar pagamentos já registrados.
            </p>
            <div className="mt-2">
              <RecurringList
                recurringExpenses={data.recurringExpenses}
                projected={projected}
                categories={data.categories}
                yearMonth={yearMonth}
              />
            </div>
          </section>

          <section className={cardClass} aria-labelledby="nova-recorrente-title">
            <h2 id="nova-recorrente-title" className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
              Nova despesa recorrente
            </h2>
            <RecurringForm
              key={yearMonth}
              action={createRecurringExpenseAction}
              categories={data.categories}
              idPrefix="new-rec"
              submitLabel="Adicionar recorrente"
              defaults={{
                description: "",
                amount: "",
                dueDay: "10",
                startDate: formatISODate({ year, month, day: 1 }),
                categoryId: "",
              }}
            />
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className={`${cardClass} lg:col-span-2`} aria-labelledby="categorias-title">
            <h2 id="categorias-title" className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
              Categorias
            </h2>
            <CategoryList categories={data.categories} />
          </section>

          <section className={cardClass} aria-labelledby="nova-categoria-title">
            <h2 id="nova-categoria-title" className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
              Nova categoria
            </h2>
            <CategoryForm
              action={createCategoryAction}
              idPrefix="new-cat"
              submitLabel="Criar categoria"
              defaults={{ name: "", kind: "expense", color: "#0f766e" }}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
