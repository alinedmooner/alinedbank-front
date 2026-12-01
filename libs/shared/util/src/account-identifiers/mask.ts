/** Characters shown in place of the hidden part. */
const MASK = '••••';

/**
 * Masks an account identifier (IBAN, CLABE, card number) to its last four characters, the
 * usual way to refer to an account without exposing it in full.
 *
 * @param value - Identifier in any notation.
 * @returns E.g. `•••• 1332`, or only the mask when the value is too short.
 */
export function maskAccountNumber(value: string): string {
  const compact = value.replaceAll(/\s/g, '');
  return compact.length > 4 ? `${MASK} ${compact.slice(-4)}` : MASK;
}
