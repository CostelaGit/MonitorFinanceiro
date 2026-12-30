import { describe, expect, it } from "vitest";
import { debtCreateSchema, debtUpdateSchema } from "./schemas";

describe("debt validation schemas", () => {
  const valid = {
    name: "Cartão Loja",
    installmentAmount: "400,00",
    totalInstallments: "12",
    initialPaidCount: "2",
    firstDueDate: "2027-01-15",
    categoryId: "",
  };

  it("parses valid debt creation input", () => {
    const res = debtCreateSchema.safeParse(valid);
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.installmentAmount).toBe(40000);
      expect(res.data.totalInstallments).toBe(12);
      expect(res.data.initialPaidCount).toBe(2);
      expect(res.data.categoryId).toBeNull();
    }
  });

  it("rejects paid count greater than total installments", () => {
    const res = debtCreateSchema.safeParse({
      ...valid,
      totalInstallments: "5",
      initialPaidCount: "6",
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.error.flatten().fieldErrors.initialPaidCount).toEqual([
        "Parcelas pagas não podem ultrapassar o total de parcelas.",
      ]);
    }
  });

  it("rejects invalid amount or zero installments", () => {
    const res = debtCreateSchema.safeParse({
      ...valid,
      installmentAmount: "0",
      totalInstallments: "0",
    });
    expect(res.success).toBe(false);
  });

  it("validates debt update schema", () => {
    expect(
      debtUpdateSchema.safeParse({ name: "Financiamento", categoryId: "" })
        .success
    ).toBe(true);
    expect(
      debtUpdateSchema.safeParse({ name: "", categoryId: "" }).success
    ).toBe(false);
  });
});
