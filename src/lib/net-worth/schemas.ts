import { z } from "zod";
import { parseBRLToCents } from "@/lib/currency";
import { isValidISODate } from "@/lib/date";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function nonNegativeBRLField(requiredMsg: string, negativeMsg: string) {
  return z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: "custom", message: requiredMsg });
        return z.NEVER;
      }
      const cents = parseBRLToCents(value);
      if (cents === null) {
        ctx.addIssue({ code: "custom", message: "Valor inválido." });
        return z.NEVER;
      }
      return cents;
    })
    .refine((cents) => cents >= 0, negativeMsg);
}

const optionalNonNegativeBRLField = z
  .string()
  .trim()
  .optional()
  .transform((value, ctx) => {
    if (!value) return 0;
    const cents = parseBRLToCents(value);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Valor inválido." });
      return z.NEVER;
    }
    return cents;
  })
  .refine((cents) => cents >= 0, "O aporte não pode ser negativo.");

export const assetSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do ativo.")
    .max(120, "Use no máximo 120 caracteres."),
  assetClass: z.enum(
    [
      "fixed_income",
      "stocks",
      "funds",
      "crypto",
      "cash",
      "real_estate",
      "other",
    ],
    { message: "Classe de ativo inválida." }
  ),
  notes: z
    .string()
    .trim()
    .max(300, "Use no máximo 300 caracteres.")
    .optional()
    .transform((value) => (value ? value : null)),
});

export const snapshotSchema = z.object({
  assetId: z
    .string()
    .trim()
    .regex(UUID_RE, "Selecione um ativo válido."),
  recordedOn: z
    .string()
    .trim()
    .min(1, "Informe a data do registro.")
    .refine(isValidISODate, "Data inválida."),
  balance: nonNegativeBRLField(
    "Informe o saldo.",
    "O saldo não pode ser negativo."
  ),
  contribution: optionalNonNegativeBRLField,
});
