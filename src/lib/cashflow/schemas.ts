import { z } from "zod";
import { parseBRLToCents } from "@/lib/currency";
import { isValidISODate } from "@/lib/date";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const amountField = z
  .string()
  .trim()
  .min(1, "Informe o valor.")
  .transform((value, ctx) => {
    const cents = parseBRLToCents(value);
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: "Valor inválido." });
      return z.NEVER;
    }
    return cents;
  })
  .refine((cents) => cents > 0, "O valor deve ser maior que zero.");

const dateField = z
  .string()
  .trim()
  .min(1, "Informe a data.")
  .refine(isValidISODate, "Data inválida.");

const optionalCategoryField = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : null))
  .refine((value) => value === null || UUID_RE.test(value), "Categoria inválida.");

const descriptionField = z
  .string()
  .trim()
  .min(1, "Informe a descrição.")
  .max(120, "Use no máximo 120 caracteres.");

export const transactionSchema = z
  .object({
    type: z.enum(["income", "expense"], { message: "Tipo inválido." }),
    description: descriptionField,
    amount: amountField,
    occurredOn: dateField,
    categoryId: optionalCategoryField,
    status: z.enum(["pending", "settled"], { message: "Status inválido." }),
    isRecurring: z
      .union([z.boolean(), z.string()])
      .optional()
      .transform((v) => v === true || v === "true" || v === "on"),
    dueDay: z.union([z.number(), z.string()]).optional(),
  })
  .transform((data, ctx) => {
    if (!data.isRecurring) {
      return { ...data, dueDay: null as number | null };
    }

    const rawDueDay =
      data.dueDay === undefined || data.dueDay === null
        ? ""
        : String(data.dueDay).trim();

    if (!rawDueDay) {
      const dayFromDate = Number(data.occurredOn.split("-")[2]);
      return { ...data, dueDay: dayFromDate };
    }

    const parsedDay = Number(rawDueDay);
    if (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 31) {
      ctx.addIssue({
        code: "custom",
        path: ["dueDay"],
        message: "O dia padrão deve estar entre 1 e 31.",
      });
      return z.NEVER;
    }

    return { ...data, dueDay: parsedDay };
  });

export const recurringExpenseSchema = z.object({
  type: z
    .enum(["income", "expense"], { message: "Tipo inválido." })
    .default("expense"),
  description: descriptionField,
  amount: amountField,
  dueDay: z.coerce
    .number({ message: "Informe o dia de vencimento." })
    .int("Use um dia inteiro.")
    .min(1, "O dia deve estar entre 1 e 31.")
    .max(31, "O dia deve estar entre 1 e 31."),
  startDate: dateField,
  categoryId: optionalCategoryField,
});

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome da categoria.")
    .max(40, "Use no máximo 40 caracteres."),
  kind: z.enum(["income", "expense", "debt"], { message: "Tipo inválido." }),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida."),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
export type RecurringExpenseInput = z.infer<typeof recurringExpenseSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
