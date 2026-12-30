import { Check, Pencil, Trash2, Undo2 } from "lucide-react";
import {
  deleteDebtAction,
  setInstallmentStatusAction,
  updateDebtAction,
} from "@/app/dividas/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { iconButtonClass } from "@/components/ui/styles";
import type { Category } from "@/lib/cashflow/types";
import { formatCentsToBRL } from "@/lib/currency";
import { formatDateBR, formatMonthLabelBR, parseYearMonth } from "@/lib/date";
import type { DebtProjection } from "@/lib/debts/types";
import { DebtEditForm } from "./debt-form";

interface DebtListProps {
  projections: DebtProjection[];
  categories: Category[];
}

export function DebtList({ projections, categories }: DebtListProps) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  if (projections.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Nenhuma dívida cadastrada. Adicione suas dívidas parceladas para acompanhar
        a previsão de quitação.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {projections.map((projection) => {
        const { debt } = projection;
        const category = debt.category_id
          ? categoryById.get(debt.category_id)
          : undefined;
        const payoffLabel = projection.estimatedPayoffMonth
          ? formatMonthLabelBR(
              parseYearMonth(projection.estimatedPayoffMonth).year,
              parseYearMonth(projection.estimatedPayoffMonth).month
            )
          : null;

        return (
          <article
            key={debt.id}
            className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-semibold text-slate-900 dark:text-white">
                    {debt.name}
                  </h3>
                  {category && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: category.color }}
                        aria-hidden="true"
                      />
                      {category.name}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      projection.isPaidOff
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    }`}
                  >
                    {projection.isPaidOff ? "Quitada" : "Em andamento"}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                  <span>
                    Parcela:{" "}
                    <strong className="text-slate-900 dark:text-white">
                      {formatCentsToBRL(debt.installment_amount_cents)}
                    </strong>
                  </span>
                  <span>
                    Restante:{" "}
                    <strong className="text-slate-900 dark:text-white">
                      {formatCentsToBRL(projection.remainingBalanceCents)}
                    </strong>
                  </span>
                  <span>
                    {projection.paidCount}/{projection.totalCount} pagas (
                    {projection.remainingCount} restante
                    {projection.remainingCount === 1 ? "" : "s"})
                  </span>
                  {payoffLabel && projection.estimatedPayoffDate && (
                    <span className="capitalize">
                      Quitação prevista:{" "}
                      <strong className="text-teal-700 dark:text-teal-400">
                        {payoffLabel}
                      </strong>{" "}
                      ({formatDateBR(projection.estimatedPayoffDate)})
                    </span>
                  )}
                </div>
              </div>

              <form action={deleteDebtAction.bind(null, debt.id)}>
                <ConfirmSubmitButton
                  message={`Excluir a dívida "${debt.name}" e todas as suas parcelas?`}
                  className={iconButtonClass}
                  ariaLabel={`Excluir dívida ${debt.name}`}
                  title="Excluir dívida"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </ConfirmSubmitButton>
              </form>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Progresso de quitação</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {projection.progressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={projection.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
              >
                <div
                  className={`h-full rounded-full transition-all ${
                    projection.isPaidOff ? "bg-emerald-600" : "bg-teal-600"
                  }`}
                  style={{ width: `${projection.progressPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-4">
              <details className="w-full">
                <summary className="cursor-pointer text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                  Ver parcelas ({projection.paidCount}/{projection.totalCount})
                </summary>
                <ul className="mt-2 max-h-72 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 px-3 dark:divide-slate-800 dark:border-slate-800">
                  {projection.installments.map((inst) => {
                    const isPaid = inst.status === "paid";
                    return (
                      <li
                        key={inst.id}
                        className="flex items-center justify-between gap-2 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            #{inst.installment_number}/{projection.totalCount}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            {formatDateBR(inst.due_date)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-medium ${
                              isPaid
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {isPaid ? "Paga" : "Pendente"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {formatCentsToBRL(inst.amount_cents)}
                          </span>
                          <form
                            action={setInstallmentStatusAction.bind(
                              null,
                              inst.id,
                              isPaid ? "pending" : "paid"
                            )}
                          >
                            <button
                              type="submit"
                              className={iconButtonClass}
                              aria-label={
                                isPaid
                                  ? `Reverter parcela ${inst.installment_number} para pendente`
                                  : `Marcar parcela ${inst.installment_number} como paga`
                              }
                              title={
                                isPaid
                                  ? "Reverter para pendente"
                                  : "Marcar como paga"
                              }
                            >
                              {isPaid ? (
                                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          </form>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </details>

              <details className="w-full">
                <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-slate-600 hover:underline dark:text-slate-400">
                  <Pencil className="h-3 w-3" aria-hidden="true" /> Editar nome ou categoria
                </summary>
                <div className="mt-2 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <DebtEditForm
                    action={updateDebtAction.bind(null, debt.id)}
                    categories={categories}
                    idPrefix={`edit-debt-${debt.id}`}
                    defaults={{
                      name: debt.name,
                      categoryId: debt.category_id ?? "",
                    }}
                  />
                </div>
              </details>
            </div>
          </article>
        );
      })}
    </div>
  );
}
