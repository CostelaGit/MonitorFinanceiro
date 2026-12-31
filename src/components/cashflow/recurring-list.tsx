import { Check, Pause, Pencil, Play, Trash2, Undo2 } from "lucide-react";
import {
  deleteRecurringExpenseAction,
  deleteTransactionAction,
  markRecurringExpensePaidAction,
  setRecurringExpenseActiveAction,
  updateRecurringExpenseAction,
} from "@/app/transacoes/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { iconButtonClass } from "@/components/ui/styles";
import type {
  Category,
  ProjectedRecurringExpense,
  RecurringExpenseRecord,
} from "@/lib/cashflow/types";
import { centsToInputValue, formatCentsToBRL } from "@/lib/currency";
import { formatDateBR } from "@/lib/date";
import { RecurringForm } from "./recurring-form";

interface RecurringListProps {
  recurringExpenses: RecurringExpenseRecord[];
  projected: ProjectedRecurringExpense[];
  categories: Category[];
  yearMonth: string;
}

export function RecurringList({
  recurringExpenses,
  projected,
  categories,
  yearMonth,
}: RecurringListProps) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const projectedById = new Map(projected.map((p) => [p.recurring.id, p]));

  if (recurringExpenses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Nenhum item recorrente. Cadastre receitas ou contas fixas como salário, aluguel e internet.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {recurringExpenses.map((recurring) => {
        const entry = projectedById.get(recurring.id);
        const category = recurring.category_id
          ? categoryById.get(recurring.category_id)
          : undefined;

        const isIncome = recurring.type === "income";
        let badge: { label: string; className: string };
        if (!recurring.is_active && !entry) {
          badge = {
            label: "Pausada",
            className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
          };
        } else if (!entry) {
          badge = {
            label: "Ainda não iniciada",
            className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
          };
        } else if (entry.status === "settled") {
          badge = {
            label: isIncome ? "Recebida" : "Paga",
            className:
              "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
          };
        } else {
          badge = {
            label: "Pendente",
            className:
              "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
          };
        }

        return (
          <li
            key={recurring.id}
            className={`py-3 ${recurring.is_active ? "" : "opacity-75"}`}
          >
            <div className="flex items-start gap-3">
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: category?.color ?? "#94a3b8" }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {recurring.description}
                  </p>
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      isIncome
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatCentsToBRL(entry?.amountCents ?? recurring.amount_cents)}
                  </p>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {entry
                      ? `${isIncome ? "Previsto" : "Vence"} ${formatDateBR(entry.dueDate)}`
                      : `Todo dia ${recurring.due_day}`}
                  </span>
                  <span>·</span>
                  <span>{category?.name ?? "Sem categoria"}</span>
                  <span className={`rounded-full px-2 py-0.5 font-medium ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center">
                {entry && entry.linkedTransactionId === null && (
                  <form
                    action={markRecurringExpensePaidAction.bind(null, recurring.id, yearMonth)}
                  >
                    <button
                      type="submit"
                      className={iconButtonClass}
                      aria-label={isIncome ? "Marcar como recebida neste mês" : "Marcar como paga neste mês"}
                      title={isIncome ? "Marcar como recebida neste mês" : "Marcar como paga neste mês"}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </form>
                )}
                {entry?.linkedTransactionId && (
                  <form action={deleteTransactionAction.bind(null, entry.linkedTransactionId)}>
                    <ConfirmSubmitButton
                      message="Desfazer o pagamento deste mês?"
                      className={iconButtonClass}
                      ariaLabel="Desfazer pagamento do mês"
                      title="Desfazer pagamento do mês"
                    >
                      <Undo2 className="h-4 w-4" aria-hidden="true" />
                    </ConfirmSubmitButton>
                  </form>
                )}
                <form
                  action={setRecurringExpenseActiveAction.bind(
                    null,
                    recurring.id,
                    !recurring.is_active
                  )}
                >
                  <button
                    type="submit"
                    className={iconButtonClass}
                    aria-label={recurring.is_active ? "Pausar recorrência" : "Reativar recorrência"}
                    title={recurring.is_active ? "Pausar" : "Reativar"}
                  >
                    {recurring.is_active ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>
                <form action={deleteRecurringExpenseAction.bind(null, recurring.id)}>
                  <ConfirmSubmitButton
                    message={`Excluir a despesa recorrente "${recurring.description}"? Pagamentos já registrados serão mantidos como lançamentos.`}
                    className={iconButtonClass}
                    ariaLabel="Excluir despesa recorrente"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </ConfirmSubmitButton>
                </form>
              </div>
            </div>

            <details className="ml-5 mt-1">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                <Pencil className="h-3 w-3" aria-hidden="true" /> Editar
              </summary>
              <div className="mt-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <RecurringForm
                  action={updateRecurringExpenseAction.bind(null, recurring.id)}
                  categories={categories}
                  idPrefix={`edit-rec-${recurring.id}`}
                  submitLabel="Salvar alterações"
                  defaults={{
                    type: recurring.type,
                    description: recurring.description,
                    amount: centsToInputValue(recurring.amount_cents),
                    dueDay: String(recurring.due_day),
                    startDate: recurring.start_date,
                    categoryId: recurring.category_id ?? "",
                  }}
                />
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
