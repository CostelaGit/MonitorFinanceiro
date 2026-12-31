import { buildMonthlyCalendarEvents } from "@/lib/calendar/events";
import type { CalendarEvent } from "@/lib/calendar/types";
import {
  computeMonthlySummary,
  projectRecurringExpenses,
} from "@/lib/cashflow/projection";
import type {
  MonthlySummary,
  RecurringExpenseRecord,
  TransactionRecord,
} from "@/lib/cashflow/types";
import { formatYearMonth, getMonthBounds, getTodayISODate } from "@/lib/date";
import {
  computeConsolidatedDebtSummary,
  computeDebtProjection,
} from "@/lib/debts/payoff";
import type {
  ConsolidatedDebtSummary,
  DebtInstallmentItem,
  DebtProjection,
  DebtRecord,
} from "@/lib/debts/types";
import {
  computeNetWorthSeries,
  computeNetWorthSummary,
} from "@/lib/net-worth/evolution";
import type {
  AssetRecord,
  AssetSnapshotRecord,
  NetWorthSummary,
} from "@/lib/net-worth/types";
import { createClient } from "@/lib/supabase/server";

export interface DashboardData {
  year: number;
  month: number;
  yearMonth: string;
  todayDate: string;
  cashflowSummary: MonthlySummary;
  debtSummary: ConsolidatedDebtSummary;
  topDebts: DebtProjection[];
  netWorthSummary: NetWorthSummary;
  monthEvents: CalendarEvent[];
  upcomingEvents: CalendarEvent[];
}

export async function getDashboardData(
  now: Date = new Date()
): Promise<DashboardData> {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const todayDate = getTodayISODate(now);
  const { start, end } = getMonthBounds(year, month);

  const supabase = await createClient();

  const [
    transactionsRes,
    recurringRes,
    debtsRes,
    installmentsRes,
    assetsRes,
    snapshotsRes,
  ] = await Promise.all([
    supabase
      .from("transactions")
      .select(
        "id, type, description, amount_cents, occurred_on, status, category_id, recurring_expense_id"
      )
      .gte("occurred_on", start)
      .lte("occurred_on", end),
    supabase
      .from("recurring_expenses")
      .select(
        "id, type, description, amount_cents, due_day, is_active, start_date, category_id"
      ),
    supabase
      .from("debts")
      .select(
        "id, name, category_id, installment_amount_cents, total_installments, first_due_date"
      ),
    supabase
      .from("debt_installments")
      .select(
        "id, debt_id, installment_number, due_date, amount_cents, status, paid_at"
      )
      .order("installment_number", { ascending: true }),
    supabase
      .from("assets")
      .select("id, name, asset_class, notes, is_active"),
    supabase
      .from("asset_snapshots")
      .select("id, asset_id, recorded_on, balance_cents, contribution_cents")
      .order("recorded_on", { ascending: false }),
  ]);

  const firstError =
    transactionsRes.error ??
    recurringRes.error ??
    debtsRes.error ??
    installmentsRes.error ??
    assetsRes.error ??
    snapshotsRes.error;
  if (firstError) {
    throw new Error(`Falha ao carregar dashboard: ${firstError.message}`);
  }

  const transactions = (transactionsRes.data ?? []).map((t) => ({
    ...t,
    amount_cents: Number(t.amount_cents),
  })) as TransactionRecord[];

  const recurringExpenses = (recurringRes.data ?? []).map((r) => ({
    ...r,
    amount_cents: Number(r.amount_cents),
    due_day: Number(r.due_day),
  })) as RecurringExpenseRecord[];

  const debts = (debtsRes.data ?? []).map((d) => ({
    ...d,
    installment_amount_cents: Number(d.installment_amount_cents),
    total_installments: Number(d.total_installments),
  })) as DebtRecord[];

  const installments = (installmentsRes.data ?? []).map((i) => ({
    ...i,
    installment_number: Number(i.installment_number),
    amount_cents: Number(i.amount_cents),
  })) as DebtInstallmentItem[];

  const assets = (assetsRes.data ?? []) as AssetRecord[];
  const snapshots = (snapshotsRes.data ?? []).map((s) => ({
    ...s,
    balance_cents: Number(s.balance_cents),
    contribution_cents: Number(s.contribution_cents),
  })) as AssetSnapshotRecord[];

  const projectedRecurring = projectRecurringExpenses(
    recurringExpenses,
    transactions,
    year,
    month
  );
  const monthDebtInstallments = installments.filter(
    (i) => i.due_date >= start && i.due_date <= end
  );
  const cashflowSummary = computeMonthlySummary({
    year,
    month,
    transactions,
    projectedRecurring,
    debtInstallments: monthDebtInstallments,
  });

  const installmentsByDebt = new Map<string, DebtInstallmentItem[]>();
  const debtNamesById: Record<string, string> = {};
  for (const debt of debts) {
    debtNamesById[debt.id] = debt.name;
  }
  for (const inst of installments) {
    const list = installmentsByDebt.get(inst.debt_id) ?? [];
    list.push(inst);
    installmentsByDebt.set(inst.debt_id, list);
  }
  const debtProjections = debts.map((d) =>
    computeDebtProjection(d, installmentsByDebt.get(d.id) ?? [])
  );
  const debtSummary = computeConsolidatedDebtSummary(debtProjections);
  const topDebts = debtProjections
    .filter((p) => !p.isPaidOff && p.estimatedPayoffDate !== null)
    .sort((a, b) => b.remainingBalanceCents - a.remainingBalanceCents)
    .slice(0, 3);

  const series = computeNetWorthSeries(assets, snapshots, "all");
  const netWorthSummary = computeNetWorthSummary(assets, snapshots, series);

  const monthEvents = buildMonthlyCalendarEvents({
    year,
    month,
    transactions,
    projectedRecurring,
    debtInstallments: monthDebtInstallments,
    debtNamesById,
  });
  const upcomingEvents = monthEvents
    .filter((event) => event.date >= todayDate)
    .slice(0, 6);

  return {
    year,
    month,
    yearMonth: formatYearMonth(year, month),
    todayDate,
    cashflowSummary,
    debtSummary,
    topDebts,
    netWorthSummary,
    monthEvents,
    upcomingEvents,
  };
}
