import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            MonitorFinanceiro
          </Link>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Escolha uma nova senha para acessar sua conta.
          </p>
        </div>

        <ResetPasswordForm />
      </div>
    </main>
  );
}
