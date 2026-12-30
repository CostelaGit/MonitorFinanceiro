import { Pencil, Trash2 } from "lucide-react";
import {
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/transacoes/actions";
import { ConfirmSubmitButton } from "@/components/ui/confirm-submit-button";
import { iconButtonClass } from "@/components/ui/styles";
import type { Category } from "@/lib/cashflow/types";
import { CategoryForm } from "./category-form";

const KIND_LABEL: Record<Category["kind"], string> = {
  income: "Receita",
  expense: "Despesa",
  debt: "Dívida",
};

export function CategoryList({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Nenhuma categoria criada ainda.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 dark:divide-slate-800">
      {categories.map((category) => (
        <li key={category.id} className="py-2">
          <div className="flex items-center gap-3">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: category.color }}
              aria-hidden="true"
            />
            <p className="min-w-0 flex-1 truncate text-sm text-slate-900 dark:text-white">
              {category.name}
            </p>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {KIND_LABEL[category.kind]}
            </span>
            <form action={deleteCategoryAction.bind(null, category.id)}>
              <ConfirmSubmitButton
                message={`Excluir a categoria "${category.name}"? Os lançamentos ficarão sem categoria.`}
                className={iconButtonClass}
                ariaLabel="Excluir categoria"
                title="Excluir"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </ConfirmSubmitButton>
            </form>
          </div>
          <details className="ml-6 mt-1">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
              <Pencil className="h-3 w-3" aria-hidden="true" /> Editar
            </summary>
            <div className="mt-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <CategoryForm
                action={updateCategoryAction.bind(null, category.id)}
                idPrefix={`edit-cat-${category.id}`}
                submitLabel="Salvar categoria"
                defaults={{
                  name: category.name,
                  kind: category.kind,
                  color: category.color,
                }}
              />
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
