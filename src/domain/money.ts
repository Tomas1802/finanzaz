const formatter = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Format a number as CAD currency, e.g. "$2,895". */
export function money(value: number): string {
  return formatter.format(value);
}

/** Round to cents to avoid floating point drift in the ledger. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Parse a free-text amount, tolerant of Spanish-locale input.
 * - "1234.50" -> 1234.5
 * - "1,234"   -> 1234   (comma as thousands separator)
 * - "1.234,56" -> 1234.56 (dot thousands, comma decimal)
 * Returns NaN for invalid input.
 */
export function parseAmount(raw: string): number {
  const stripped = raw.replace(/[^0-9.,]/g, '');
  if (stripped === '') return NaN;

  const sepIdx = Math.max(stripped.lastIndexOf(','), stripped.lastIndexOf('.'));
  if (sepIdx === -1) return Number(stripped);

  const trailingDigits = stripped.length - sepIdx - 1;
  // A trailing group of exactly 3 digits is a thousands group ("1,234" -> 1234);
  // 1–2 trailing digits mean the rightmost separator is the decimal point.
  if (trailingDigits === 3) {
    return Number(stripped.replace(/[.,]/g, ''));
  }
  const intPart = stripped.slice(0, sepIdx).replace(/[.,]/g, '');
  const fracPart = stripped.slice(sepIdx + 1).replace(/[.,]/g, '');
  return Number(`${intPart}.${fracPart}`);
}
