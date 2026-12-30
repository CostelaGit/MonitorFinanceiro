"use client";

import { useActionState } from "react";
import { FieldError, FormFeedback } from "@/components/ui/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import type { Category } from "@/lib/cashflow/types";
import { INITIAL_FORM_STATE, type FormActionState } from "@/lib/forms";

export interface RecurringFormDefaults {
  description: string;
  amount: string;
  dueDay: string;
  startDate: string;
  categoryId: string;
}

interface RecurringFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  categories: Category[];
  defaults: RecurringFormDefaults;
  submitLabel: string;
  idPrefix: string;
}

export function RecurringForm({
  action,
  categories,
  defaults,
  submitLabel,
  idPrefix,
}: RecurringFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_FORM_STATE);
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};
  const expenseCategories = categories.filter((c) => c.kind === "expense");

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      <div>
        <label htmlFor={`${idPrefix}-description`} className={labelClass}>
          Descrição
        </label>
        <input
          id={`${idPrefix}-description`}
          name="description"
          defaultValue={values.description}
          className={inputClass}
          placeholder="Ex.: Aluguel, Internet, Streaming"
          maxLength={120}
        />
        <FieldError errors={errors.description} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-amount`} className={labelClass}>
            Valor mensal (R$)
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
          <label htmlFor={`${idPrefix}-due`} className={labelClass}>
            Dia do vencimento
          </label>
          <input
            id={`${idPrefix}-due`}
            name="dueDay"
            type="number"
            min={1}
            max={31}
            defaultValue={values.dueDay}
            className={inputClass}
          />
          <FieldError errors={errors.dueDay} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-start`} className={labelClass}>
            Início
          </label>
          <input
            id={`${idPrefix}-start`}
            name="startDate"
            type="date"
            defaultValue={values.startDate}
            className={inputClass}
          />
          <FieldError errors={errors.startDate} />
        </div>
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
            {expenseCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <FieldError errors={errors.categoryId} />
        </div>
      </div>

      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full`}>
        {isPending ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
