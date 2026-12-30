"use client";

import { useActionState } from "react";
import { FieldError, FormFeedback } from "@/components/ui/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import { INITIAL_FORM_STATE, type FormActionState } from "@/lib/forms";
import { ASSET_CLASS_LABELS, type AssetClass } from "@/lib/net-worth/types";

export interface AssetFormDefaults {
  name: string;
  assetClass: string;
  notes: string;
}

interface AssetFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  defaults: AssetFormDefaults;
  submitLabel: string;
  idPrefix: string;
}

const ASSET_CLASSES = Object.entries(ASSET_CLASS_LABELS) as [
  AssetClass,
  string,
][];

export function AssetForm({
  action,
  defaults,
  submitLabel,
  idPrefix,
}: AssetFormProps) {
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
          Nome do ativo
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          defaultValue={values.name}
          className={inputClass}
          placeholder="Ex.: Tesouro Selic, IVVB11, Reserva"
          maxLength={120}
        />
        <FieldError errors={errors.name} />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-class`} className={labelClass}>
          Classe
        </label>
        <select
          id={`${idPrefix}-class`}
          name="assetClass"
          defaultValue={values.assetClass}
          className={inputClass}
        >
          {ASSET_CLASSES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <FieldError errors={errors.assetClass} />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-notes`} className={labelClass}>
          Observações (opcional)
        </label>
        <input
          id={`${idPrefix}-notes`}
          name="notes"
          defaultValue={values.notes}
          className={inputClass}
          placeholder="Corretora, objetivo, liquidez..."
          maxLength={300}
        />
        <FieldError errors={errors.notes} />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full`}
      >
        {isPending ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
