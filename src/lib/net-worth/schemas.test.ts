import { describe, expect, it } from "vitest";
import { assetSchema, snapshotSchema } from "./schemas";

describe("net worth validation schemas", () => {
  const validAssetId = "11111111-1111-1111-1111-111111111111";

  it("validates asset creation", () => {
    expect(
      assetSchema.safeParse({
        name: "Tesouro Selic",
        assetClass: "fixed_income",
        notes: "",
      }).success
    ).toBe(true);

    expect(
      assetSchema.safeParse({
        name: "",
        assetClass: "invalid",
      }).success
    ).toBe(false);
  });

  it("parses snapshot balance and optional contribution", () => {
    const res = snapshotSchema.safeParse({
      assetId: validAssetId,
      recordedOn: "2027-01-31",
      balance: "10.500,00",
      contribution: "",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.balance).toBe(1050000);
      expect(res.data.contribution).toBe(0);
    }
  });

  it("rejects negative balance or negative contribution", () => {
    const negBal = snapshotSchema.safeParse({
      assetId: validAssetId,
      recordedOn: "2027-01-31",
      balance: "-100,00",
      contribution: "50,00",
    });
    expect(negBal.success).toBe(false);

    const negContrib = snapshotSchema.safeParse({
      assetId: validAssetId,
      recordedOn: "2027-01-31",
      balance: "100,00",
      contribution: "-50,00",
    });
    expect(negContrib.success).toBe(false);
  });
});
