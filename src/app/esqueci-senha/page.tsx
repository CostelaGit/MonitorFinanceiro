import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

interface ForgotPasswordPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const { error } = await searchParams;
  const initialError =
    error === "link-invalido"
      ? "O link de recuperação é inválido ou expirou. Solicite um novo link abaixo."
      : undefined;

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
            Informe seu e-mail para receber o link de redefinição de senha.
          </p>
        </div>

        <ForgotPasswordForm initialError={initialError} />
      </div>
    </main>
  );
}
