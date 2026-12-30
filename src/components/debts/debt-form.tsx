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

export interface DebtCreateDefaults {
  name: string;
  installmentAmount: string;
  totalInstallments: string;
  initialPaidCount: string;
  firstDueDate: string;
  categoryId: string;
}

interface DebtCreateFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  categories: Category[];
  defaults: DebtCreateDefaults;
}

export function DebtCreateForm({
  action,
  categories,
  defaults,
}: DebtCreateFormProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_FORM_STATE
  );
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      <div>
        <label htmlFor="new-debt-name" className={labelClass}>
          Nome da dívida
        </label>
        <input
          id="new-debt-name"
          name="name"
          defaultValue={values.name}
          className={inputClass}
          placeholder="Ex.: Notebook, Parcelamento Carro"
          maxLength={120}
        />
        <FieldError errors={errors.name} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="new-debt-amount" className={labelClass}>
            Valor da parcela (R$)
          </label>
          <input
            id="new-debt-amount"
            name="installmentAmount"
            inputMode="decimal"
            defaultValue={values.installmentAmount}
            className={inputClass}
            placeholder="0,00"
          />
          <FieldError errors={errors.installmentAmount} />
        </div>
        <div>
          <label htmlFor="new-debt-total" className={labelClass}>
            Total de parcelas
          </label>
          <input
            id="new-debt-total"
            name="totalInstallments"
            type="number"
            min={1}
            max={480}
            defaultValue={values.totalInstallments}
            className={inputClass}
          />
          <FieldError errors={errors.totalInstallments} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="new-debt-paid" className={labelClass}>
            Parcelas já pagas
          </label>
          <input
            id="new-debt-paid"
            name="initialPaidCount"
            type="number"
            min={0}
            max={480}
            defaultValue={values.initialPaidCount}
            className={inputClass}
          />
          <FieldError errors={errors.initialPaidCount} />
        </div>
        <div>
          <label htmlFor="new-debt-date" className={labelClass}>
            1º vencimento
          </label>
          <input
            id="new-debt-date"
            name="firstDueDate"
            type="date"
            defaultValue={values.firstDueDate}
            className={inputClass}
          />
          <FieldError errors={errors.firstDueDate} />
        </div>
      </div>

      <div>
        <label htmlFor="new-debt-category" className={labelClass}>
          Categoria (opcional)
        </label>
        <select
          id="new-debt-category"
          name="categoryId"
          defaultValue={values.categoryId}
          className={inputClass}
        >
          <option value="">Sem categoria</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError errors={errors.categoryId} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full`}
      >
        {isPending ? "Gerando parcelas..." : "Cadastrar dívida"}
      </button>
    </form>
  );
}

interface DebtEditFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  categories: Category[];
  defaults: { name: string; categoryId: string };
  idPrefix: string;
}

export function DebtEditForm({
  action,
  categories,
  defaults,
  idPrefix,
}: DebtEditFormProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_FORM_STATE
  );
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      <div>
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>
          Nome da dívida
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          defaultValue={values.name}
          className={inputClass}
          maxLength={120}
        />
        <FieldError errors={errors.name} />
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
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <FieldError errors={errors.categoryId} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full`}
      >
        {isPending ? "Salvando..." : "Salvar alterações"}
      </button>
    </form>
  );
}
