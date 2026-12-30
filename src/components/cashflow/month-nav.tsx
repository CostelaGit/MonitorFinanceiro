import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatMonthLabelBR, formatYearMonth, shiftYearMonth } from "@/lib/date";

interface MonthNavProps {
  year: number;
  month: number;
  basePath: string;
  isCurrentMonth: boolean;
}

export function MonthNav({ year, month, basePath, isCurrentMonth }: MonthNavProps) {
  const prev = shiftYearMonth(year, month, -1);
  const next = shiftYearMonth(year, month, 1);
  const linkClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <nav aria-label="Selecionar mês" className="flex items-center gap-2">
      <Link
        href={`${basePath}?mes=${formatYearMonth(prev.year, prev.month)}`}
        className={linkClass}
        aria-label="Mês anterior"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </Link>
      <span className="min-w-36 text-center text-sm font-semibold capitalize text-slate-900 dark:text-white">
        {formatMonthLabelBR(year, month)}
      </span>
      <Link
        href={`${basePath}?mes=${formatYearMonth(next.year, next.month)}`}
        className={linkClass}
        aria-label="Próximo mês"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      {!isCurrentMonth && (
        <Link
          href={basePath}
          className="ml-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
        >
          Mês atual
        </Link>
      )}
    </nav>
  );
}
