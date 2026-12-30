"use client";

import { useActionState } from "react";
import { FieldError, FormFeedback } from "@/components/ui/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import { INITIAL_FORM_STATE, type FormActionState } from "@/lib/forms";

export interface CategoryFormDefaults {
  name: string;
  kind: string;
  color: string;
}

interface CategoryFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  defaults: CategoryFormDefaults;
  submitLabel: string;
  idPrefix: string;
}

export function CategoryForm({
  action,
  defaults,
  submitLabel,
  idPrefix,
}: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_FORM_STATE);
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      <div>
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>
          Nome
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          defaultValue={values.name}
          className={inputClass}
          placeholder="Ex.: Moradia, Alimentação, Salário"
          maxLength={40}
        />
        <FieldError errors={errors.name} />
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-3">
        <div>
          <label htmlFor={`${idPrefix}-kind`} className={labelClass}>
            Tipo
          </label>
          <select
            id={`${idPrefix}-kind`}
            name="kind"
            defaultValue={values.kind}
            className={inputClass}
          >
            <option value="expense">Despesa</option>
            <option value="income">Receita</option>
            <option value="debt">Dívida</option>
          </select>
          <FieldError errors={errors.kind} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-color`} className={labelClass}>
            Cor
          </label>
          <input
            id={`${idPrefix}-color`}
            name="color"
            type="color"
            defaultValue={values.color}
            className="mt-1 block h-[38px] w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900"
          />
          <FieldError errors={errors.color} />
        </div>
      </div>

      <button type="submit" disabled={isPending} className={`${primaryButtonClass} w-full`}>
        {isPending ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
