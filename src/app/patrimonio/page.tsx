import { ArrowLeft, PieChart, TrendingUp } from "lucide-react";
import Link from "next/link";
import {
  createAssetAction,
  upsertSnapshotAction,
} from "@/app/patrimonio/actions";
import { AssetForm } from "@/components/net-worth/asset-form";
import { AssetList } from "@/components/net-worth/asset-list";
import { NetWorthChart } from "@/components/net-worth/net-worth-chart";
import { SnapshotForm } from "@/components/net-worth/snapshot-form";
import { cardClass } from "@/components/ui/styles";
import { formatCentsToBRL } from "@/lib/currency";
import { getTodayISODate } from "@/lib/date";
import {
  computeNetWorthSeries,
  computeNetWorthSummary,
} from "@/lib/net-worth/evolution";
import { getNetWorthPageData } from "@/lib/net-worth/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Patrimônio e Investimentos | MonitorFinanceiro",
};

export default async function PatrimonioPage() {
  const data = await getNetWorthPageData();
  const series = computeNetWorthSeries(data.assets, data.snapshots, "all");
  const summary = computeNetWorthSummary(data.assets, data.snapshots, series);
  const firstActiveAsset = data.assets.find((a) => a.is_active);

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
            Patrimônio e Investimentos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Registre saldos e aportes manuais e acompanhe a evolução do seu
            patrimônio.
          </p>
        </header>

        <section
          aria-label="Resumo patrimonial"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <div className={cardClass}>
            <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
              Patrimônio total atual
              <TrendingUp
                className="h-5 w-5 text-teal-600"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {formatCentsToBRL(summary.currentTotalCents)}
            </p>
            {summary.deltaCents !== null ? (
              <p
                className={`mt-2 text-xs font-medium ${
                  summary.deltaCents >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {summary.deltaCents >= 0 ? "+" : ""}
                {formatCentsToBRL(summary.deltaCents)}
                {summary.deltaPercent !== null &&
                  ` (${summary.deltaPercent >= 0 ? "+" : ""}${summary.deltaPercent}%)`}{" "}
                em relação ao registro anterior
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Registre ao menos 2 datas para comparar a variação.
              </p>
            )}
          </div>

          <div className={cardClass}>
            <div className="flex items-center justify-between text-sm font-medium text-slate-600 dark:text-slate-400">
              Distribuição por classe
              <PieChart
                className="h-5 w-5 text-slate-500"
                aria-hidden="true"
              />
            </div>
            {summary.breakdownByClass.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Sem saldos registrados ainda.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {summary.breakdownByClass.map((item) => (
                  <li
                    key={item.assetClass}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      {item.label}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {formatCentsToBRL(item.totalCents)} ({item.sharePercent}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className={cardClass} aria-labelledby="grafico-patrimonio">
          <h2
            id="grafico-patrimonio"
            className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
          >
            Evolução patrimonial
          </h2>
          <NetWorthChart assets={data.assets} snapshots={data.snapshots} />
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
          <section
            className={`${cardClass} lg:col-span-2`}
            aria-labelledby="ativos-lista-title"
          >
            <h2
              id="ativos-lista-title"
              className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
            >
              Ativos e histórico
            </h2>
            <AssetList
              assets={data.assets}
              snapshots={data.snapshots}
              latestSnapshotByAsset={summary.latestSnapshotByAsset}
            />
          </section>

          <div className="space-y-6">
            <section className={cardClass} aria-labelledby="novo-snapshot-title">
              <h2
                id="novo-snapshot-title"
                className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
              >
                Registrar saldo / aporte
              </h2>
              <SnapshotForm
                action={upsertSnapshotAction}
                assets={data.assets}
                idPrefix="new-snap"
                submitLabel="Salvar snapshot"
                defaults={{
                  assetId: firstActiveAsset?.id ?? "",
                  recordedOn: getTodayISODate(),
                  balance: "",
                  contribution: "",
                }}
              />
            </section>

            <section className={cardClass} aria-labelledby="novo-ativo-title">
              <h2
                id="novo-ativo-title"
                className="mb-3 text-base font-semibold text-slate-900 dark:text-white"
              >
                Novo ativo
              </h2>
              <AssetForm
                action={createAssetAction}
                idPrefix="new-asset"
                submitLabel="Cadastrar ativo"
                defaults={{
                  name: "",
                  assetClass: "fixed_income",
                  notes: "",
                }}
              />
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
