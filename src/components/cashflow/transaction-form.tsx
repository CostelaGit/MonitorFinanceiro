"use client";

import { useActionState, useState } from "react";
import { FieldError, FormFeedback } from "@/components/ui/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import type { Category } from "@/lib/cashflow/types";
import { INITIAL_FORM_STATE, type FormActionState } from "@/lib/forms";

export interface TransactionFormDefaults {
  type: string;
  description: string;
  amount: string;
  occurredOn: string;
  categoryId: string;
  status: string;
  isRecurring?: boolean;
  dueDay?: string;
}

interface TransactionFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  categories: Category[];
  defaults: TransactionFormDefaults;
  submitLabel: string;
  idPrefix: string;
  allowRecurring?: boolean;
}

function extractDayFromISO(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return "";
  const day = Number(parts[2]);
  return Number.isInteger(day) && day >= 1 && day <= 31 ? String(day) : "";
}

export function TransactionForm({
  action,
  categories,
  defaults,
  submitLabel,
  idPrefix,
  allowRecurring = false,
}: TransactionFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_FORM_STATE);
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};
  const selectable = categories.filter((c) => c.kind !== "debt");

  const [isRecurring, setIsRecurring] = useState(
    Boolean(values.isRecurring)
  );
  const [dueDay, setDueDay] = useState(
    values.dueDay ?? extractDayFromISO(values.occurredOn)
  );
  const [dueDayEdited, setDueDayEdited] = useState(Boolean(values.dueDay));

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      <fieldset>
        <legend className={labelClass}>Tipo</legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {[
            { value: "expense", label: "Despesa" },
            { value: "income", label: "Receita" },
          ].map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:checked]:font-semibold has-[:checked]:text-teal-800 dark:border-slate-700 dark:has-[:checked]:bg-teal-950/40 dark:has-[:checked]:text-teal-300"
            >
              <input
                type="radio"
                name="type"
                value={option.value}
                defaultChecked={values.type === option.value}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
        <FieldError errors={errors.type} />
      </fieldset>

      <div>
        <label htmlFor={`${idPrefix}-description`} className={labelClass}>
          Descrição
        </label>
        <input
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={values.description}
          className={inputClass}
          placeholder="Ex.: Supermercado, Salário"
          maxLength={120}
        />
        <FieldError errors={errors.description} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-amount`} className={labelClass}>
            Valor (R$)
          </label>
          <input
            id={`${idPrefix}-amount`}
            name="amount"
            inputMode="decimal"
            defaultValue={values.amount}
            className={inputClass}
            placeholder="0,00"
          />
          <FieldError errors={errors.amount} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-date`} className={labelClass}>
            Data
          </label>
          <input
            id={`${idPrefix}-date`}
            name="occurredOn"
            type="date"
            defaultValue={values.occurredOn}
            onChange={(e) => {
              if (!dueDayEdited) {
                setDueDay(extractDayFromISO(e.target.value));
              }
            }}
            className={inputClass}
          />
          <FieldError errors={errors.occurredOn} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-category`} className={labelClass}>
            Categoria
          </label>
          <select
            id={`${idPrefix}-category`}
            name="categoryId"
            defaultValue={values.categoryId}
            className={inputClass}
          >
            <option value="">Sem categoria</option>
            {selectable.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError errors={errors.categoryId} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-status`} className={labelClass}>
            Status
          </label>
          <select
            id={`${idPrefix}-status`}
            name="status"
            defaultValue={values.status}
            className={inputClass}
          >
            <option value="pending">Pendente</option>
            <option value="settled">Pago / Recebido</option>
          </select>
          <FieldError errors={errors.status} />
        </div>
      </div>

      {allowRecurring && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              name="isRecurring"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
            />
            Repetir todo mês (recorrente)
          </label>

          {isRecurring && (
            <div className="mt-2.5">
              <label htmlFor={`${idPrefix}-due-day`} className={labelClass}>
                Dia padrão do mês
              </label>
              <input
                id={`${idPrefix}-due-day`}
                name="dueDay"
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => {
                  setDueDay(e.target.value);
                  setDueDayEdited(true);
                }}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Usado para projetar os próximos meses. Se o dia variar em algum mês, edite só o lançamento daquele mês.
              </p>
              <FieldError errors={errors.dueDay} />
            </div>
          )}
        </div>
      )}

      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full`}>
        {isPending ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
