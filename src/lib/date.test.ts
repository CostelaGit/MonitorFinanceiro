import { describe, expect, it } from "vitest";
import {
  addMonths,
  clampDueDay,
  getMonthBounds,
  isValidISODate,
  resolveYearMonthParam,
  shiftYearMonth,
  formatDateBR,
  formatISODate,
  getDaysInMonth,
  isLeapYear,
  parseISODate,
  parseYearMonth,
  resolveDueDate,
} from "./date";

describe("date helpers", () => {
  it("detects leap years and days in month", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);

    expect(getDaysInMonth(2024, 2)).toBe(29);
    expect(getDaysInMonth(2026, 2)).toBe(28);
    expect(getDaysInMonth(2026, 4)).toBe(30);
    expect(getDaysInMonth(2026, 12)).toBe(31);
  });

  it("parses and formats pure ISO dates without timezone shift", () => {
    expect(parseISODate("2026-12-30")).toEqual({
      year: 2026,
      month: 12,
      day: 30,
    });
    expect(formatISODate({ year: 2027, month: 1, day: 5 })).toBe("2027-01-05");
    expect(formatDateBR("2027-01-05")).toBe("05/01/2027");
    expect(parseYearMonth("2027-02")).toEqual({ year: 2027, month: 2 });
  });

  it("rejects invalid dates", () => {
    expect(() => parseISODate("2026-02-29")).toThrow();
    expect(() => parseISODate("30/12/2026")).toThrow();
  });

  it("clamps due_day to the last valid day of the month", () => {
    expect(clampDueDay(2026, 2, 31)).toBe(28);
    expect(clampDueDay(2024, 2, 31)).toBe(29);
    expect(clampDueDay(2026, 4, 31)).toBe(30);
    expect(resolveDueDate(2026, 2, 31)).toBe("2026-02-28");
    expect(resolveDueDate(2024, 2, 30)).toBe("2024-02-29");
    expect(resolveDueDate(2026, 5, 10)).toBe("2026-05-10");
  });

  it("handles month bounds, shifting and query params", () => {
    expect(getMonthBounds(2028, 2)).toEqual({
      start: "2028-02-01",
      end: "2028-02-29",
    });
    expect(shiftYearMonth(2027, 1, -1)).toEqual({ year: 2026, month: 12 });
    expect(shiftYearMonth(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(resolveYearMonthParam("2027-03")).toEqual({ year: 2027, month: 3 });
    expect(resolveYearMonthParam("invalid", new Date(2026, 11, 30))).toEqual({
      year: 2026,
      month: 12,
    });
    expect(isValidISODate("2027-02-29")).toBe(false);
    expect(isValidISODate("2028-02-29")).toBe(true);
  });

  it("adds months safely across year boundaries and shorter months", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2024-01-31", 1)).toBe("2024-02-29");
    expect(addMonths("2026-11-15", 3)).toBe("2027-02-15");
    expect(addMonths("2026-03-10", -4)).toBe("2025-11-10");
  });
});
