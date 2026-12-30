export interface PlainDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_MONTH_RE = /^(\d{4})-(\d{2})$/;

/**
 * Returns whether the given Gregorian year is a leap year.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Returns the number of days in a given month (1-12).
 */
export function getDaysInMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`Invalid month: ${month}`);
  }
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

/**
 * Parses a pure calendar date string ("YYYY-MM-DD") without timezone conversion.
 */
export function parseISODate(dateStr: string): PlainDate {
  const match = ISO_DATE_RE.exec(dateStr.trim());
  if (!match) {
    throw new Error(`Invalid ISO date format: "${dateStr}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    throw new RangeError(
      `Invalid day ${day} for ${year}-${String(month).padStart(2, "0")}`
    );
  }

  return { year, month, day };
}

/**
 * Formats a PlainDate as "YYYY-MM-DD" without timezone conversion.
 */
export function formatISODate(date: PlainDate): string {
  const y = String(date.year).padStart(4, "0");
  const m = String(date.month).padStart(2, "0");
  const d = String(date.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Formats a pure ISO date ("YYYY-MM-DD") to pt-BR display format ("DD/MM/YYYY").
 */
export function formatDateBR(dateStr: string): string {
  const { year, month, day } = parseISODate(dateStr);
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${String(year).padStart(4, "0")}`;
}

/**
 * Formats a year and month (1-12) as "YYYY-MM".
 */
export function formatYearMonth(year: number, month: number): string {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError(`Invalid month: ${month}`);
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

/**
 * Parses a "YYYY-MM" string into year and month (1-12).
 */
export function parseYearMonth(ym: string): { year: number; month: number } {
  const match = ISO_MONTH_RE.exec(ym.trim());
  if (!match) {
    throw new Error(`Invalid year-month format: "${ym}"`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) {
    throw new RangeError(`Invalid month: ${month}`);
  }
  return { year, month };
}

/**
 * Clamps a recurring due day (1-31) to the last valid day of the given year/month.
 */
export function clampDueDay(
  year: number,
  month: number,
  dueDay: number
): number {
  if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) {
    throw new RangeError(`Invalid due day: ${dueDay}`);
  }
  return Math.min(dueDay, getDaysInMonth(year, month));
}

/**
 * Resolves a recurring expense due_day in a target year/month to a pure "YYYY-MM-DD" string.
 */
export function resolveDueDate(
  year: number,
  month: number,
  dueDay: number
): string {
  return formatISODate({
    year,
    month,
    day: clampDueDay(year, month, dueDay),
  });
}

/**
 * Adds a number of months (positive or negative) to a pure ISO date,
 * clamping the day to the target month's length (e.g., Jan 31 + 1 month = Feb 28/29).
 */
export function addMonths(dateStr: string, monthsToAdd: number): string {
  if (!Number.isInteger(monthsToAdd)) {
    throw new Error("monthsToAdd must be an integer");
  }
  const { year, month, day } = parseISODate(dateStr);
  const totalMonths = year * 12 + (month - 1) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12 + 12) % 12 + 1;
  const targetDay = Math.min(day, getDaysInMonth(targetYear, targetMonth));
  return formatISODate({
    year: targetYear,
    month: targetMonth,
    day: targetDay,
  });
}

/**
 * Returns whether a string is a valid pure ISO date ("YYYY-MM-DD").
 */
export function isValidISODate(dateStr: string): boolean {
  try {
    parseISODate(dateStr);
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns the first and last day ("YYYY-MM-DD") of a given year/month.
 */
export function getMonthBounds(
  year: number,
  month: number
): { start: string; end: string } {
  return {
    start: formatISODate({ year, month, day: 1 }),
    end: formatISODate({ year, month, day: getDaysInMonth(year, month) }),
  };
}

/**
 * Shifts a year/month by a number of months (positive or negative).
 */
export function shiftYearMonth(
  year: number,
  month: number,
  delta: number
): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 + 1 };
}

/**
 * Compares two year/month pairs. Returns negative, zero, or positive.
 */
export function compareYearMonth(
  a: { year: number; month: number },
  b: { year: number; month: number }
): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/**
 * Resolves a "YYYY-MM" query param into year/month, falling back to the current local month.
 */
export function resolveYearMonthParam(
  param: string | string[] | undefined,
  now: Date = new Date()
): { year: number; month: number } {
  const value = Array.isArray(param) ? param[0] : param;
  if (value) {
    try {
      return parseYearMonth(value);
    } catch {
      // fall through to current month
    }
  }
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

/**
 * Formats a year/month as a pt-BR label (e.g. "janeiro de 2027").
 */
export function formatMonthLabelBR(year: number, month: number): string {
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

/**
 * Returns today's local date as "YYYY-MM-DD".
 */
export function getTodayISODate(now: Date = new Date()): string {
  return formatISODate({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}
