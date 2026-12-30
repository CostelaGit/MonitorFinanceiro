import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-6 dark:bg-slate-950">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Área autenticada configurada. Os módulos de dívidas, patrimônio e
            calendário serão adicionados nas próximas etapas.
          </p>
          <div className="mt-3 flex flex-wrap gap-4">
            <Link
              href="/transacoes"
              className="inline-flex text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Ir para Transações →
            </Link>
            <Link
              href="/dividas"
              className="inline-flex text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Ir para Dívidas →
            </Link>
            <Link
              href="/patrimonio"
              className="inline-flex text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Ir para Patrimônio →
            </Link>
            <Link
              href="/calendario"
              className="inline-flex text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
            >
              Ir para Calendário →
            </Link>
          </div>
        </div>
        <LogoutButton />
      </div>
    </main>
  );
}
