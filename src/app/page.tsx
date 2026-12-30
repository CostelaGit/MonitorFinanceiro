import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Layers,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { getAuthorLinks, siteConfig } from "@/lib/site-config";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Wallet,
    title: "Fluxo de caixa mensal",
    description:
      "Registre receitas, despesas pontuais e contas recorrentes com projeção automática por mês e controle de status.",
  },
  {
    icon: CreditCard,
    title: "Previsão de quitação de dívidas",
    description:
      "Acompanhe parcelas pagas e pendentes, saldo devedor e a data exata em que cada dívida e o total serão quitados.",
  },
  {
    icon: TrendingUp,
    title: "Evolução de patrimônio",
    description:
      "Registre saldos e aportes por classe de ativo e visualize o crescimento patrimonial ao longo do tempo.",
  },
  {
    icon: CalendarDays,
    title: "Calendário financeiro",
    description:
      "Veja entradas, contas recorrentes e vencimentos de parcelas em uma grade mensal com resumo diário.",
  },
  {
    icon: Smartphone,
    title: "Mobile-first & PWA",
    description:
      "Interface responsiva instalável na tela inicial do celular com sincronização em nuvem entre dispositivos.",
  },
  {
    icon: ShieldCheck,
    title: "Isolamento com RLS",
    description:
      "Autenticação via Supabase Auth e políticas Row Level Security garantindo que cada usuário acesse apenas seus dados.",
  },
];

const ARCHITECTURE_ITEMS = [
  {
    label: "Frontend",
    value: "Next.js (App Router) + TypeScript + Tailwind CSS",
  },
  {
    label: "Backend & Dados",
    value: "Server Actions + Supabase Postgres + Auth SSR",
  },
  {
    label: "Segurança",
    value: "Row Level Security (auth.uid() = user_id) e validação Zod",
  },
  {
    label: "Precisão & Qualidade",
    value: "Valores em centavos (bigint), datas ISO puras e testes Vitest",
  },
];

export default async function HomePage() {
  let isAuthenticated = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  const authorLinks = getAuthorLinks();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">
              MF
            </span>
            <span>{siteConfig.appName}</span>
          </Link>

          <nav aria-label="Acesso à aplicação" className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Ir para o Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Entrar
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
                >
                  Criar conta
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/50 dark:text-teal-300">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Projeto Full Stack · Next.js + Supabase + PWA
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Controle financeiro pessoal com clareza sobre dívidas, patrimônio e
              fluxo mensal.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {siteConfig.tagline}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  Ir para o Dashboard
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                  >
                    Testar aplicação
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    Já tenho conta
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="features-heading"
          className="border-t border-slate-200 bg-white py-12 sm:py-16 dark:border-slate-800 dark:bg-slate-900/50"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2
              id="features-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Funcionalidades principais
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Construído para responder o que realmente importa no dia a dia
              financeiro.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700/10 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="arch-heading"
          className="border-t border-slate-200 py-12 sm:py-16 dark:border-slate-800"
        >
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
            <div>
              <h2
                id="arch-heading"
                className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
              >
                Stack e decisões técnicas
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Arquitetura enxuta com tipagem estrita, regras de domínio
                puras testadas unitariamente e persistência isolada por usuário
                no Postgres.
              </p>

              <dl className="mt-6 space-y-3">
                {ARCHITECTURE_ITEMS.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-600"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 text-sm font-medium text-slate-900 dark:text-white">
                        {item.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>

            <aside
              aria-labelledby="author-heading"
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                Para recrutadores
              </p>
              <h2
                id="author-heading"
                className="mt-1 text-xl font-bold text-slate-900 dark:text-white"
              >
                {siteConfig.author.name}
              </h2>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {siteConfig.author.role}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {siteConfig.author.bio}
              </p>

              {authorLinks.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {authorLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noopener noreferrer" : undefined}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                      {link.label}
                      {link.external && (
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </a>
                  ))}
                </div>
              )}
            </aside>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {siteConfig.appName} · Desenvolvido por {siteConfig.author.name}
        </div>
      </footer>
    </div>
  );
}
