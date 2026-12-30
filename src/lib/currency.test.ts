import { describe, expect, it } from "vitest";
import {
  centsToDecimal,
  decimalToCents,
  formatCentsToBRL,
  parseBRLToCents,
} from "./currency";

describe("currency helpers", () => {
  it("formats integer cents as BRL", () => {
    expect(formatCentsToBRL(150000).replace(/\u00a0/g, " ")).toBe("R$ 1.500,00");
    expect(formatCentsToBRL(0).replace(/\u00a0/g, " ")).toBe("R$ 0,00");
    expect(formatCentsToBRL(-4599).replace(/\u00a0/g, " ")).toBe("-R$ 45,99");
    expect(formatCentsToBRL(BigInt(25050)).replace(/\u00a0/g, " ")).toBe(
      "R$ 250,50"
    );
  });

  it("parses BRL strings into integer cents", () => {
    expect(parseBRLToCents("R$ 1.500,25")).toBe(150025);
    expect(parseBRLToCents("1500,5")).toBe(150050);
    expect(parseBRLToCents("1500.75")).toBe(150075);
    expect(parseBRLToCents("1.500")).toBe(150000);
    expect(parseBRLToCents("1,500.25")).toBe(150025);
    expect(parseBRLToCents("42")).toBe(4200);
    expect(parseBRLToCents("-10,50")).toBe(-1050);
  });

  it("returns null for invalid BRL strings", () => {
    expect(parseBRLToCents("")).toBeNull();
    expect(parseBRLToCents("R$ ")).toBeNull();
    expect(parseBRLToCents("abc")).toBeNull();
    expect(parseBRLToCents("10,20,30")).toBeNull();
  });

  it("converts between decimal numbers and cents safely", () => {
    expect(decimalToCents(19.99)).toBe(1999);
    expect(decimalToCents(0.1 + 0.2)).toBe(30);
    expect(centsToDecimal(1999)).toBe(19.99);
    expect(centsToDecimal(BigInt(500))).toBe(5);
  });
});
