import { z } from "zod";
import { parseBRLToCents } from "@/lib/currency";
import { isValidISODate } from "@/lib/date";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const debtCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Informe o nome da dívida.")
      .max(120, "Use no máximo 120 caracteres."),
    installmentAmount: z
      .string()
      .trim()
      .min(1, "Informe o valor da parcela.")
      .transform((value, ctx) => {
        const cents = parseBRLToCents(value);
        if (cents === null) {
          ctx.addIssue({ code: "custom", message: "Valor inválido." });
          return z.NEVER;
        }
        return cents;
      })
      .refine((cents) => cents > 0, "O valor da parcela deve ser maior que zero."),
    totalInstallments: z.coerce
      .number({ message: "Informe o número de parcelas." })
      .int("Use um número inteiro.")
      .min(1, "Informe pelo menos 1 parcela.")
      .max(480, "Use no máximo 480 parcelas."),
    initialPaidCount: z.coerce
      .number({ message: "Informe um número válido." })
      .int("Use um número inteiro.")
      .min(0, "Não pode ser negativo.")
      .default(0),
    firstDueDate: z
      .string()
      .trim()
      .min(1, "Informe a data do 1º vencimento.")
      .refine(isValidISODate, "Data inválida."),
    categoryId: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value ? value : null))
      .refine(
        (value) => value === null || UUID_RE.test(value),
        "Categoria inválida."
      ),
  })
  .refine((data) => data.initialPaidCount <= data.totalInstallments, {
    message: "Parcelas pagas não podem ultrapassar o total de parcelas.",
    path: ["initialPaidCount"],
  });

export const debtUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da dívida.")
    .max(120, "Use no máximo 120 caracteres."),
  categoryId: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : null))
    .refine(
      (value) => value === null || UUID_RE.test(value),
      "Categoria inválida."
    ),
});
