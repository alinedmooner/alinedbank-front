/** Weights applied to the first 17 digits of a CLABE, repeating 3, 7, 1. */
const WEIGHTS = [3, 7, 1] as const;

/** Exactly 18 digits. */
const CLABE_SHAPE = /^\d{18}$/;

/**
 * Removes spaces from a CLABE as typed or printed.
 *
 * @param value - CLABE in any notation.
 * @returns The 18 digits.
 */
function normalizeClabe(value: string): string {
  return value.replaceAll(/\s/g, '');
}

/**
 * Computes the check digit of a CLABE (Mexico's standardized 18-digit account number) from its
 * first 17 digits, as specified by Banxico: weights 3, 7, 1; sum of the products modulo 10;
 * check digit = (10 − sum) mod 10.
 *
 * @param first17 - Bank (3), branch (3) and account (11) digits.
 * @returns The check digit, 0 to 9.
 */
export function clabeCheckDigit(first17: string): number {
  let sum = 0;
  for (const [index, character] of [...first17].entries()) {
    sum += (Number(character) * (WEIGHTS[index % 3] ?? 1)) % 10;
  }
  return (10 - (sum % 10)) % 10;
}

/**
 * Checks a CLABE: 18 digits whose last one is the correct check digit.
 *
 * @param value - CLABE, spaces allowed.
 * @returns `true` when the CLABE is valid.
 */
export function isValidClabe(value: string): boolean {
  const clabe = normalizeClabe(value);
  return CLABE_SHAPE.test(clabe) && clabeCheckDigit(clabe.slice(0, 17)) === Number(clabe[17]);
}

/**
 * Formats a CLABE for display: bank, branch, account and check digit.
 *
 * @param value - CLABE in any notation.
 * @returns E.g. `032 180 00011835971 9`.
 */
export function formatClabe(value: string): string {
  const clabe = normalizeClabe(value);
  return `${clabe.slice(0, 3)} ${clabe.slice(3, 6)} ${clabe.slice(6, 17)} ${clabe.slice(17)}`;
}

/**
 * Reads the three-digit bank code (ABM) of a CLABE.
 *
 * @param value - CLABE in any notation.
 * @returns The bank code, e.g. `032`.
 */
export function clabeBankCode(value: string): string {
  return normalizeClabe(value).slice(0, 3);
}
