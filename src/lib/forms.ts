import type { ZodError } from "zod";

export interface FormActionState {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  success?: string;
  /** Submitted raw values, echoed back on failure so inputs keep the user's data. */
  values?: Record<string, string>;
  /** Timestamp of the last successful submission. */
  submittedAt?: number;
}

export const INITIAL_FORM_STATE: FormActionState = {};

export function fieldErrorsFrom(
  error: ZodError,
  values?: Record<string, string>
): FormActionState {
  return {
    fieldErrors: error.flatten().fieldErrors as Record<
      string,
      string[] | undefined
    >,
    values,
  };
}

export function formDataToObject(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") result[key] = value;
  }
  return result;
}
