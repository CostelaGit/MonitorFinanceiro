import { describe, expect, it } from "vitest";
import {
  categorySchema,
  recurringExpenseSchema,
  transactionSchema,
} from "./schemas";

describe("transactionSchema", () => {
  const valid = {
    type: "expense",
    description: "Mercado",
    amount: "150,90",
    occurredOn: "2027-01-15",
    categoryId: "",
    status: "pending",
  };

  it("parses a valid expense and converts amount to cents", () => {
    const result = transactionSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.amount).toBe(15090);
      expect(result.data.categoryId).toBeNull();
    }
  });

  it("rejects zero, negative or invalid amounts", () => {
    for (const amount of ["0", "-10", "abc", ""]) {
      const result = transactionSchema.safeParse({ ...valid, amount });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.amount?.length).toBeGreaterThan(0);
      }
    }
  });

  it("rejects missing required fields and invalid dates", () => {
    const result = transactionSchema.safeParse({
      ...valid,
      description: "  ",
      occurredOn: "2027-02-30",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      expect(fields.description?.length).toBeGreaterThan(0);
      expect(fields.occurredOn?.length).toBeGreaterThan(0);
    }
  });

  it("rejects invalid category ids", () => {
    const result = transactionSchema.safeParse({ ...valid, categoryId: "x" });
    expect(result.success).toBe(false);
  });

  it("parses recurring transaction with explicit dueDay or defaults from occurredOn", () => {
    const withDueDay = transactionSchema.safeParse({
      ...valid,
      type: "income",
      occurredOn: "2027-01-03",
      isRecurring: "on",
      dueDay: "5",
    });
    expect(withDueDay.success).toBe(true);
    if (withDueDay.success) {
      expect(withDueDay.data.isRecurring).toBe(true);
      expect(withDueDay.data.dueDay).toBe(5);
    }

    const withoutDueDay = transactionSchema.safeParse({
      ...valid,
      occurredOn: "2027-01-12",
      isRecurring: true,
    });
    expect(withoutDueDay.success).toBe(true);
    if (withoutDueDay.success) {
      expect(withoutDueDay.data.dueDay).toBe(12);
    }
  });

  it("rejects invalid dueDay when recurring is enabled", () => {
    const result = transactionSchema.safeParse({
      ...valid,
      isRecurring: "on",
      dueDay: "32",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.dueDay?.length).toBeGreaterThan(0);
    }
  });
});

describe("recurringExpenseSchema", () => {
  it("accepts due days between 1 and 31 and defaults type to expense", () => {
    const result = recurringExpenseSchema.safeParse({
      description: "Aluguel",
      amount: "1.500,00",
      dueDay: "31",
      startDate: "2027-01-01",
      categoryId: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe("expense");
      expect(result.data.amount).toBe(150000);
      expect(result.data.dueDay).toBe(31);
    }
  });

  it("accepts recurring income type", () => {
    const result = recurringExpenseSchema.safeParse({
      type: "income",
      description: "Salário",
      amount: "5.000,00",
      dueDay: "5",
      startDate: "2027-01-05",
      categoryId: "",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe("income");
    }
  });

  it("rejects due days outside 1-31", () => {
    for (const dueDay of ["0", "32", "abc"]) {
      const result = recurringExpenseSchema.safeParse({
        description: "Aluguel",
        amount: "100",
        dueDay,
        startDate: "2027-01-01",
      });
      expect(result.success).toBe(false);
    }
  });
});

describe("categorySchema", () => {
  it("validates name, kind and color", () => {
    expect(
      categorySchema.safeParse({ name: "Moradia", kind: "expense", color: "#0f766e" })
        .success
    ).toBe(true);
    expect(
      categorySchema.safeParse({ name: "", kind: "other", color: "red" }).success
    ).toBe(false);
  });
});
