"use client";

import { useActionState } from "react";
import { FieldError, FormFeedback } from "@/components/ui/form-feedback";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
} from "@/components/ui/styles";
import { INITIAL_FORM_STATE, type FormActionState } from "@/lib/forms";
import type { AssetRecord } from "@/lib/net-worth/types";

export interface SnapshotFormDefaults {
  assetId: string;
  recordedOn: string;
  balance: string;
  contribution: string;
}

interface SnapshotFormProps {
  action: (prev: FormActionState, formData: FormData) => Promise<FormActionState>;
  assets: AssetRecord[];
  defaults: SnapshotFormDefaults;
  submitLabel: string;
  idPrefix: string;
  lockAsset?: boolean;
}

export function SnapshotForm({
  action,
  assets,
  defaults,
  submitLabel,
  idPrefix,
  lockAsset = false,
}: SnapshotFormProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_FORM_STATE
  );
  const values = { ...defaults, ...state.values };
  const errors = state.fieldErrors ?? {};
  const activeAssets = assets.filter((a) => a.is_active);

  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormFeedback state={state} />

      {lockAsset ? (
        <input type="hidden" name="assetId" value={values.assetId} />
      ) : (
        <div>
          <label htmlFor={`${idPrefix}-asset`} className={labelClass}>
            Ativo
          </label>
          <select
            id={`${idPrefix}-asset`}
            name="assetId"
            defaultValue={values.assetId}
            className={inputClass}
          >
            {activeAssets.length === 0 && (
              <option value="">Cadastre um ativo primeiro</option>
            )}
            {activeAssets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>
          <FieldError errors={errors.assetId} />
        </div>
      )}

      <div>
        <label htmlFor={`${idPrefix}-date`} className={labelClass}>
          Data do registro
        </label>
        <input
          id={`${idPrefix}-date`}
          name="recordedOn"
          type="date"
          defaultValue={values.recordedOn}
          className={inputClass}
        />
        <FieldError errors={errors.recordedOn} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${idPrefix}-balance`} className={labelClass}>
            Saldo total (R$)
          </label>
          <input
            id={`${idPrefix}-balance`}
            name="balance"
            inputMode="decimal"
            defaultValue={values.balance}
            className={inputClass}
            placeholder="0,00"
          />
          <FieldError errors={errors.balance} />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-contribution`} className={labelClass}>
            Aporte (R$)
          </label>
          <input
            id={`${idPrefix}-contribution`}
            name="contribution"
            inputMode="decimal"
            defaultValue={values.contribution}
            className={inputClass}
            placeholder="0,00"
          />
          <FieldError errors={errors.contribution} />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending || (!lockAsset && activeAssets.length === 0)}
        className={`${primaryButtonClass} w-full`}
      >
        {isPending ? "Salvando..." : submitLabel}
      </button>
    </form>
  );
}
