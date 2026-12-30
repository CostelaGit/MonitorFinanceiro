const BRL_FORMATTER = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/**
 * Formats integer cents (number or bigint) as BRL currency string (e.g. "R$ 1.500,00").
 */
export function formatCentsToBRL(cents: number | bigint): string {
  const numericValue = typeof cents === "bigint" ? Number(cents) : cents;
  if (!Number.isFinite(numericValue)) {
    throw new Error("Invalid monetary value");
  }
  return BRL_FORMATTER.format(numericValue / 100);
}

/**
 * Parses a BRL string (e.g. "1.500,25", "R$ 1500,25", "1500.25", "1500") into integer cents.
 * Returns null if the input cannot be parsed as a finite number.
 */
export function parseBRLToCents(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Remove currency symbol and whitespace
  let cleaned = trimmed.replace(/[R$\s]/gi, "");
  if (!cleaned) return null;

  const isNegative = cleaned.startsWith("-");
  if (isNegative || cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  }
  if (!cleaned) return null;

  // Decide decimal separator:
  // If both ',' and '.' exist, the last one is the decimal separator.
  // If only ',' exists, it's the decimal separator (pt-BR convention).
  // If only '.' exists, treat as decimal separator when followed by 1-2 digits,
  // otherwise as thousands separator.
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");

  let normalized: string;
  if (lastComma !== -1 && lastDot !== -1) {
    if (lastComma > lastDot) {
      normalized = cleaned.replaceAll(".", "").replace(",", ".");
    } else {
      normalized = cleaned.replaceAll(",", "");
    }
  } else if (lastComma !== -1) {
    normalized = cleaned.replace(",", ".");
  } else if (lastDot !== -1) {
    const decimals = cleaned.length - lastDot - 1;
    if (decimals === 3 && cleaned.indexOf(".") === lastDot) {
      // e.g. "1.500" -> thousands separator
      normalized = cleaned.replaceAll(".", "");
    } else if (cleaned.indexOf(".") !== lastDot) {
      // e.g. "1.500.000" -> thousands separators
      normalized = cleaned.replaceAll(".", "");
    } else {
      normalized = cleaned;
    }
  } else {
    normalized = cleaned;
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    return null;
  }

  const cents = Math.round(parsed * 100);
  return isNegative ? -cents : cents;
}

/**
 * Formats integer cents as an editable pt-BR input value (e.g. 150025 -> "1500,25").
 */
export function centsToInputValue(cents: number | bigint): string {
  const numericValue = typeof cents === "bigint" ? Number(cents) : cents;
  if (!Number.isFinite(numericValue)) {
    throw new Error("Invalid cents value");
  }
  return (numericValue / 100).toFixed(2).replace(".", ",");
}

/**
 * Converts a decimal currency value (e.g. 12.34) to integer cents (1234).
 */
export function decimalToCents(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error("Invalid decimal amount");
  }
  return Math.round(value * 100);
}

/**
 * Converts integer cents (e.g. 1234) to a decimal number (12.34).
 */
export function centsToDecimal(cents: number | bigint): number {
  const numericValue = typeof cents === "bigint" ? Number(cents) : cents;
  if (!Number.isFinite(numericValue)) {
    throw new Error("Invalid cents value");
  }
  return numericValue / 100;
}
