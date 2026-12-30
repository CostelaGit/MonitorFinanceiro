"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCentsToBRL } from "@/lib/currency";
import { formatDateBR } from "@/lib/date";
import { computeNetWorthSeries } from "@/lib/net-worth/evolution";
import type {
  AssetRecord,
  AssetSnapshotRecord,
  TimeRange,
} from "@/lib/net-worth/types";

interface NetWorthChartProps {
  assets: AssetRecord[];
  snapshots: AssetSnapshotRecord[];
}

const RANGES: { id: TimeRange; label: string }[] = [
  { id: "3m", label: "3 meses" },
  { id: "6m", label: "6 meses" },
  { id: "12m", label: "12 meses" },
  { id: "all", label: "Tudo" },
];

export function NetWorthChart({ assets, snapshots }: NetWorthChartProps) {
  const [range, setRange] = useState<TimeRange>("all");

  const series = useMemo(
    () => computeNetWorthSeries(assets, snapshots, range),
    [assets, snapshots, range]
  );

  const chartData = useMemo(
    () =>
      series.map((point) => ({
        date: point.date,
        label: formatDateBR(point.date),
        totalReais: point.totalBalanceCents / 100,
        totalCents: point.totalBalanceCents,
        contributionCents: point.dayContributionCents,
      })),
    [series]
  );

  if (snapshots.length === 0 || chartData.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Nenhum snapshot registrado ainda. Cadastre um ativo e registre o
        primeiro saldo para visualizar o gráfico de evolução patrimonial.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Evolução consolidada com carry-forward do último saldo de cada ativo
          ativo.
        </p>
        <div
          role="group"
          aria-label="Período do gráfico"
          className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700"
        >
          {RANGES.map((item) => {
            const active = range === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRange(item.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-teal-700 text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-64 w-full sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="netWorthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#64748b" }}
              tickMargin={8}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              width={72}
              tickFormatter={(value: number) =>
                new Intl.NumberFormat("pt-BR", {
                  notation: "compact",
                  style: "currency",
                  currency: "BRL",
                }).format(value)
              }
            />
            <Tooltip
              formatter={(value) => {
                const numeric = typeof value === "number" ? value : Number(value ?? 0);
                return [formatCentsToBRL(Math.round(numeric * 100)), "Patrimônio"];
              }}
              labelFormatter={(label) => `Data: ${String(label)}`}
              contentStyle={{
                borderRadius: "0.75rem",
                borderColor: "#cbd5e1",
                fontSize: "0.75rem",
              }}
            />
            <Area
              type="monotone"
              dataKey="totalReais"
              stroke="#0f766e"
              strokeWidth={2.5}
              fill="url(#netWorthFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
