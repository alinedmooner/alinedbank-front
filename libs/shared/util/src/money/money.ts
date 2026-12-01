/**
 * An amount of money as the API exchanges it: an integer number of minor units (cents for EUR
 * and MXN, yen for JPY, fils for KWD) and an ISO 4217 currency code.
 *
 * The front-end never adds, subtracts, converts or rounds money; it only formats and parses it.
 * Arithmetic belongs to the back-end ledger.
 */
export interface Money {
  /** Amount in minor units; a safe integer, negative for debits. */
  readonly amountMinor: number;
  /** ISO 4217 alphabetic currency code, e.g. `EUR`, `MXN`. */
  readonly currency: string;
}

/** How the sign is shown: as usual, always (statements), or always except for zero. */
export type MoneySign = 'auto' | 'always' | 'exceptZero' | 'never';

/** How the currency is shown: symbol (`€`), narrow symbol, ISO code (`EUR`) or name. */
export type MoneyCurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name';

/** Options for {@link formatMoney}. */
export interface FormatMoneyOptions {
  /** Sign display; defaults to `auto`. */
  readonly sign?: MoneySign;
  /** Currency display; defaults to `symbol`. */
  readonly display?: MoneyCurrencyDisplay;
}

/** Well-formed ISO 4217 alphabetic code. */
const CURRENCY_CODE = /^[A-Z]{3}$/;

/** Formatters are expensive to create; they are cached per locale, currency and options. */
const formatters = new Map<string, Intl.NumberFormat>();

/**
 * Number of minor-unit digits of a currency, as defined by ISO 4217 (2 for EUR, 0 for JPY, 3 for
 * KWD), taken from the platform's `Intl` data.
 *
 * @param currency - ISO 4217 alphabetic code.
 * @returns The number of decimal places of the currency.
 * @throws RangeError when the code is not a well-formed currency code.
 */
export function currencyMinorDigits(currency: string): number {
  if (!CURRENCY_CODE.test(currency)) {
    throw new RangeError(`Invalid ISO 4217 currency code: ${currency}`);
  }
  return (
    new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions()
      .maximumFractionDigits ?? 2
  );
}

/**
 * Writes an amount as an exact decimal string (`1234.56`), built from the digits of the minor
 * units without floating-point arithmetic.
 *
 * @param money - Amount in minor units.
 * @returns The amount in major units as a plain decimal string.
 * @throws RangeError when the amount is not a safe integer.
 */
export function toDecimalString(money: Money): string {
  if (!Number.isSafeInteger(money.amountMinor)) {
    throw new RangeError(`Amount must be a safe integer of minor units: ${money.amountMinor}`);
  }
  const digits = currencyMinorDigits(money.currency);
  const sign = money.amountMinor < 0 ? '-' : '';
  const absolute = String(Math.abs(money.amountMinor)).padStart(digits + 1, '0');
  if (digits === 0) {
    return `${sign}${absolute}`;
  }
  const cut = absolute.length - digits;
  return `${sign}${absolute.slice(0, cut)}.${absolute.slice(cut)}`;
}

/**
 * Formats an amount for display in a locale, with exactly the currency's minor digits.
 *
 * The exact decimal string is handed to `Intl.NumberFormat`, so no precision is lost for any
 * safe integer amount.
 *
 * @param money - Amount to format.
 * @param locale - BCP 47 locale, usually the application's `LOCALE_ID`.
 * @param options - Sign and currency display.
 * @returns The localized amount, e.g. `1.234,56 €` in `es-ES`.
 */
export function formatMoney(
  money: Money,
  locale: string,
  options: FormatMoneyOptions = {},
): string {
  const sign = options.sign ?? 'auto';
  const display = options.display ?? 'symbol';
  const key = `${locale}|${money.currency}|${sign}|${display}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    const digits = currencyMinorDigits(money.currency);
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: money.currency,
      currencyDisplay: display,
      signDisplay: sign,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(toDecimalString(money) as Intl.StringNumericLiteral);
}

/** Characters a locale uses to group thousands and to separate decimals. */
interface LocaleSeparators {
  /** Thousands separator, e.g. `.` in `es-ES`. */
  readonly group: string;
  /** Decimal separator, e.g. `,` in `es-ES`. */
  readonly decimal: string;
}

/**
 * Separators a locale uses for grouping and decimals.
 *
 * @param locale - BCP 47 locale.
 * @returns The group and decimal characters.
 */
function separators(locale: string): LocaleSeparators {
  const parts = new Intl.NumberFormat(locale).formatToParts(11_111.1);
  return {
    group: parts.find((part) => part.type === 'group')?.value ?? ',',
    decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.',
  };
}

/**
 * Escapes a character for use inside a regular expression.
 *
 * @param value - Character to escape.
 * @returns The escaped character.
 */
function escapeRegExp(value: string): string {
  return value.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/**
 * Reads an amount typed by a user in a locale (`1.250,50` in `es-ES`) into minor units.
 *
 * Deliberately strict, because a misread amount moves the wrong money: group separators are
 * accepted only between groups of three digits, decimals may not exceed the currency's minor
 * digits, and negative, empty or unsafe values are rejected. Whitespace and the currency's
 * symbol or code are ignored.
 *
 * @param input - Text typed by the user.
 * @param currency - ISO 4217 code of the amount.
 * @param locale - Locale whose separators the user types.
 * @returns The amount in minor units, or `null` when the input is not a valid amount.
 */
export function parseMoney(input: string, currency: string, locale: string): number | null {
  const digits = currencyMinorDigits(currency);
  const { group, decimal } = separators(locale);
  const symbols = new Intl.NumberFormat(locale, { style: 'currency', currency })
    .formatToParts(1)
    .filter((part) => part.type === 'currency')
    .map((part) => part.value);

  let text = input;
  for (const symbol of [...symbols, currency]) {
    text = text.replaceAll(symbol, '');
  }
  text = text.replaceAll(/\s/g, '');
  const groupPattern = /\s/.test(group) ? '' : escapeRegExp(group);
  const integer = groupPattern
    ? String.raw`(\d+|\d{1,3}(${groupPattern}\d{3})+)`
    : String.raw`(\d+)`;
  const match = new RegExp(String.raw`^${integer}(?:${escapeRegExp(decimal)}(\d+))?$`).exec(text);
  if (!match) {
    return null;
  }
  const integerDigits = (match[1] ?? '').replaceAll(group, '');
  const fraction = match[3] ?? '';
  if (fraction.length > digits) {
    return null;
  }
  const minor = Number(`${integerDigits}${fraction.padEnd(digits, '0')}`);
  return Number.isSafeInteger(minor) ? minor : null;
}
