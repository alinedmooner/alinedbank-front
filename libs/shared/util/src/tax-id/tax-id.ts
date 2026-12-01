/** Control letters of the Spanish DNI and NIE, indexed by the number modulo 23. */
const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

/** DNI (8 digits and a letter) or NIE (X, Y or Z, 7 digits and a letter). */
const SPANISH_TAX_ID = /^(?:(\d{8})|([XYZ])(\d{7}))([A-Z])$/;

/** Values of the 37 CURP characters used in its check digit (Ñ included). */
const CURP_DICTIONARY = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

/** Two-letter codes of the Mexican states in a CURP, plus `NE` (born abroad). */
const CURP_STATES =
  'AS|BC|BS|CC|CL|CM|CS|CH|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE';

/** Structure of a CURP: name letters, birth date, sex, state, consonants, homoclave, check digit. */
const CURP_SHAPE = new RegExp(
  String.raw`^[A-Z][AEIOUX][A-Z]{2}\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[HMX](${CURP_STATES})[B-DF-HJ-NP-TV-Z]{3}[A-Z\d]\d$`,
);

/**
 * Removes spaces and dashes and upper-cases a tax identifier as typed.
 *
 * @param value - Identifier as typed.
 * @returns The compact upper-case form.
 */
export function normalizeTaxId(value: string): string {
  return value.replaceAll(/[\s-]/g, '').toUpperCase();
}

/**
 * Checks a Spanish DNI or NIE, including its control letter (number modulo 23; for a NIE the
 * prefix X, Y, Z counts as 0, 1, 2).
 *
 * @param value - DNI or NIE, spaces and dashes allowed.
 * @returns `true` when valid.
 */
export function isValidSpanishTaxId(value: string): boolean {
  const match = SPANISH_TAX_ID.exec(normalizeTaxId(value));
  if (!match) {
    return false;
  }
  const [, dni, niePrefix, nieDigits, letter] = match;
  const number = dni ?? `${'XYZ'.indexOf(niePrefix ?? '')}${nieDigits ?? ''}`;
  return DNI_LETTERS[Number(number) % 23] === letter;
}

/**
 * Checks a Mexican CURP: structure (including birth date, sex and state) and the check digit
 * computed over the first 17 characters with weights 18 down to 2.
 *
 * @param value - CURP, case-insensitive.
 * @returns `true` when valid.
 */
export function isValidCurp(value: string): boolean {
  const curp = normalizeTaxId(value);
  if (!CURP_SHAPE.test(curp)) {
    return false;
  }
  let sum = 0;
  for (let index = 0; index < 17; index++) {
    sum += CURP_DICTIONARY.indexOf(curp.charAt(index)) * (18 - index);
  }
  return (10 - (sum % 10)) % 10 === Number(curp[17]);
}
