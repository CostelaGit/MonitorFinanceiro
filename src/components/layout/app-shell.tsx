"use client";

import {
  ArrowLeftRight,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/logout-button";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Dashboard",
    mobileLabel: "Início",
    icon: LayoutDashboard,
  },
  {
    href: "/transacoes",
    label: "Transações",
    mobileLabel: "Caixa",
    icon: ArrowLeftRight,
  },
  {
    href: "/dividas",
    label: "Dívidas",
    mobileLabel: "Dívidas",
    icon: CreditCard,
  },
  {
    href: "/patrimonio",
    label: "Patrimônio",
    mobileLabel: "Ativos",
    icon: TrendingUp,
  },
  {
    href: "/calendario",
    label: "Calendário",
    mobileLabel: "Agenda",
    icon: CalendarDays,
  },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 md:flex">
      {/* Desktop Sidebar (>= 768px) */}
      <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-slate-200 md:bg-white md:p-4 dark:md:border-slate-800 dark:md:bg-slate-900">
        <Link
          href="/"
          className="flex items-center gap-2 px-2 py-2 text-base font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
            MF
          </span>
          <span>MonitorFinanceiro</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="mt-6 flex flex-1 flex-col gap-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
          <LogoutButton className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800" />
        </div>
      </aside>

      {/* Mobile Top Bar (< 768px) */}
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-900">
        <Link
          href="/"
          className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-xs font-bold text-white">
            MF
          </span>
          <span>MonitorFinanceiro</span>
        </Link>
        <LogoutButton className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" />
      </header>

      {/* Main Content */}
      <div className="min-w-0 flex-1 pb-20 md:pb-0">{children}</div>

      {/* Mobile Bottom Navigation (< 768px) */}
      <nav
        aria-label="Navegação mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
                active
                  ? "text-teal-700 dark:text-teal-400"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.mobileLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
