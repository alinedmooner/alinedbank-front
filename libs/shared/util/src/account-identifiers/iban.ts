/**
 * IBAN length per country (ISO 13616 registry) for the countries the bank deals with: the SEPA
 * area and other common destinations.
 */
const IBAN_LENGTHS: Readonly<Record<string, number>> = {
  AD: 24,
  AT: 20,
  BE: 16,
  BG: 22,
  CH: 21,
  CY: 28,
  CZ: 24,
  DE: 22,
  DK: 18,
  EE: 20,
  ES: 24,
  FI: 18,
  FR: 27,
  GB: 22,
  GI: 23,
  GR: 27,
  HR: 21,
  HU: 28,
  IE: 22,
  IS: 26,
  IT: 27,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  MC: 27,
  MT: 31,
  NL: 18,
  NO: 15,
  PL: 28,
  PT: 25,
  RO: 24,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  VA: 22,
  BR: 29,
};

/** Country, two check digits, then the alphanumeric basic bank account number. */
const IBAN_SHAPE = /^[A-Z]{2}\d{2}[A-Z0-9]+$/;

/**
 * Removes spaces and upper-cases an IBAN as typed or printed.
 *
 * @param value - IBAN in any common notation.
 * @returns The electronic format, e.g. `ES9121000418450200051332`.
 */
export function normalizeIban(value: string): string {
  return value.replaceAll(/\s/g, '').toUpperCase();
}

/**
 * Computes the ISO 7064 mod 97-10 remainder of a digit string, in chunks so it never exceeds
 * the safe integer range.
 *
 * @param digits - Decimal digits.
 * @returns The remainder modulo 97.
 */
function mod97(digits: string): number {
  let remainder = 0;
  for (let index = 0; index < digits.length; index += 7) {
    remainder = Number(`${remainder}${digits.slice(index, index + 7)}`) % 97;
  }
  return remainder;
}

/**
 * Checks an IBAN: shape, length for its country and the ISO 7064 mod 97-10 check digits.
 *
 * Client-side validation is for user experience; the back-end validates again.
 *
 * @param value - IBAN in electronic or print format.
 * @returns `true` when the IBAN is well formed and its check digits are correct.
 */
export function isValidIban(value: string): boolean {
  const iban = normalizeIban(value);
  if (!IBAN_SHAPE.test(iban) || IBAN_LENGTHS[iban.slice(0, 2)] !== iban.length) {
    return false;
  }
  const rearranged = `${iban.slice(4)}${iban.slice(0, 4)}`;
  const numeric = [...rearranged]
    .map((character) => Number.parseInt(character, 36).toString())
    .join('');
  return mod97(numeric) === 1;
}

/**
 * Formats an IBAN for display in groups of four characters.
 *
 * @param value - IBAN in any notation.
 * @returns The print format, e.g. `ES91 2100 0418 4502 0005 1332`.
 */
export function formatIban(value: string): string {
  return normalizeIban(value).replaceAll(/(.{4})(?=.)/g, '$1 ');
}

/**
 * Reads the ISO 3166 country code of an IBAN.
 *
 * @param value - IBAN in any notation.
 * @returns Two-letter country code.
 */
export function ibanCountry(value: string): string {
  return normalizeIban(value).slice(0, 2);
}
