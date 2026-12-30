import { Check, Pencil, Repeat, Trash2, Undo2 } from "lucide-react";
import {
  deleteTransactionAction,
  setTransactionStatusAction,
  updateTransactionAction,
} from "@/app/transacoes/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { iconButtonClass } from "@/components/ui/styles";
import type { Category, TransactionRecord } from "@/lib/cashflow/types";
import { centsToInputValue, formatCentsToBRL } from "@/lib/currency";
import { formatDateBR } from "@/lib/date";
import { TransactionForm } from "./transaction-form";

interface TransactionListProps {
  transactions: TransactionRecord[];
  categories: Category[];
}

export function TransactionList({ transactions, categories }: TransactionListProps) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  if (transactions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Nenhum lançamento neste mês. Use o formulário para adicionar receitas e despesas.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {transactions.map((transaction) => {
        const category = transaction.category_id
          ? categoryById.get(transaction.category_id)
          : undefined;
        const isIncome = transaction.type === "income";
        const isSettled = transaction.status === "settled";

        return (
          <li key={transaction.id} className="py-3">
            <div className="flex items-start gap-3">
              <span
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: category?.color ?? "#94a3b8" }}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {transaction.description}
                  </p>
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      isIncome
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {isIncome ? "+" : "-"} {formatCentsToBRL(transaction.amount_cents)}
                  </p>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>{formatDateBR(transaction.occurred_on)}</span>
                  <span>·</span>
                  <span>{category?.name ?? "Sem categoria"}</span>
                  {transaction.recurring_expense_id && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-800">
                      <Repeat className="h-3 w-3" aria-hidden="true" /> Recorrente
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2 py-0.5 font-medium ${
                      isSettled
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    }`}
                  >
                    {isSettled ? (isIncome ? "Recebido" : "Pago") : "Pendente"}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center">
                <form
                  action={setTransactionStatusAction.bind(
                    null,
                    transaction.id,
                    isSettled ? "pending" : "settled"
                  )}
                >
                  <button
                    type="submit"
                    className={iconButtonClass}
                    aria-label={
                      isSettled
                        ? "Marcar como pendente"
                        : isIncome
                          ? "Marcar como recebido"
                          : "Marcar como pago"
                    }
                    title={
                      isSettled
                        ? "Marcar como pendente"
                        : isIncome
                          ? "Marcar como recebido"
                          : "Marcar como pago"
                    }
                  >
                    {isSettled ? (
                      <Undo2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </form>
                <form action={deleteTransactionAction.bind(null, transaction.id)}>
                  <ConfirmSubmitButton
                    message={`Excluir o lançamento "${transaction.description}"?`}
                    className={iconButtonClass}
                    ariaLabel="Excluir lançamento"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </ConfirmSubmitButton>
                </form>
              </div>
            </div>

            <details className="group ml-5 mt-1">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                <Pencil className="h-3 w-3" aria-hidden="true" /> Editar
              </summary>
              <div className="mt-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <TransactionForm
                  action={updateTransactionAction.bind(null, transaction.id)}
                  categories={categories}
                  idPrefix={`edit-tx-${transaction.id}`}
                  submitLabel="Salvar alterações"
                  defaults={{
                    type: transaction.type,
                    description: transaction.description,
                    amount: centsToInputValue(transaction.amount_cents),
                    occurredOn: transaction.occurred_on,
                    categoryId: transaction.category_id ?? "",
                    status: transaction.status,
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
