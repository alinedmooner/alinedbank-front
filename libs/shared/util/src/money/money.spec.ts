import { currencyMinorDigits, formatMoney, parseMoney, toDecimalString } from './money';

const NBSP = ' ';

describe('currencyMinorDigits', () => {
  it('knows the minor unit of each ISO 4217 currency', () => {
    expect(currencyMinorDigits('EUR')).toBe(2);
    expect(currencyMinorDigits('MXN')).toBe(2);
    expect(currencyMinorDigits('JPY')).toBe(0);
    expect(currencyMinorDigits('KWD')).toBe(3);
  });

  it('rejects codes that are not currencies', () => {
    expect(() => currencyMinorDigits('EURO')).toThrow(RangeError);
  });
});

describe('toDecimalString', () => {
  it('places the decimal point from the currency, without floating point', () => {
    expect(toDecimalString({ amountMinor: 123_456, currency: 'EUR' })).toBe('1234.56');
    expect(toDecimalString({ amountMinor: -5, currency: 'EUR' })).toBe('-0.05');
    expect(toDecimalString({ amountMinor: 0, currency: 'EUR' })).toBe('0.00');
    expect(toDecimalString({ amountMinor: 1500, currency: 'JPY' })).toBe('1500');
    expect(toDecimalString({ amountMinor: 1234, currency: 'KWD' })).toBe('1.234');
    expect(toDecimalString({ amountMinor: 9_007_199_254_740_991, currency: 'EUR' })).toBe(
      '90071992547409.91',
    );
  });

  it('rejects amounts that are not safe integers', () => {
    expect(() => toDecimalString({ amountMinor: 1.5, currency: 'EUR' })).toThrow(RangeError);
    expect(() => toDecimalString({ amountMinor: 2 ** 53, currency: 'EUR' })).toThrow(RangeError);
  });
});

describe('formatMoney', () => {
  it('formats for the locale with the currency symbol', () => {
    expect(formatMoney({ amountMinor: 123_456_789, currency: 'EUR' }, 'es-ES')).toBe(
      `1.234.567,89${NBSP}€`,
    );
    expect(formatMoney({ amountMinor: 123_456_789, currency: 'EUR' }, 'en-GB')).toBe(
      '€1,234,567.89',
    );
    expect(formatMoney({ amountMinor: 123_450, currency: 'MXN' }, 'es-MX')).toBe('$1,234.50');
  });

  it('can always show the sign, as for credits in a statement', () => {
    expect(formatMoney({ amountMinor: 2500, currency: 'EUR' }, 'es-ES', { sign: 'always' })).toBe(
      `+25,00${NBSP}€`,
    );
    expect(formatMoney({ amountMinor: -2500, currency: 'EUR' }, 'es-ES', { sign: 'always' })).toBe(
      `-25,00${NBSP}€`,
    );
  });

  it('can show the ISO code instead of the symbol', () => {
    expect(formatMoney({ amountMinor: 2500, currency: 'EUR' }, 'en-GB', { display: 'code' })).toBe(
      `EUR${NBSP}25.00`,
    );
  });
});

describe('parseMoney', () => {
  it('reads amounts typed in the locale into minor units', () => {
    expect(parseMoney('1.250,50', 'EUR', 'es-ES')).toBe(125_050);
    expect(parseMoney('1250,5', 'EUR', 'es-ES')).toBe(125_050);
    expect(parseMoney('0,05', 'EUR', 'es-ES')).toBe(5);
    expect(parseMoney('1,250.50', 'EUR', 'en-GB')).toBe(125_050);
    expect(parseMoney(' 1250 ', 'MXN', 'es-MX')).toBe(125_000);
    expect(parseMoney('1500', 'JPY', 'ja-JP')).toBe(1500);
    expect(parseMoney('25 €', 'EUR', 'es-ES')).toBe(2500);
  });

  it('rejects group separators in the wrong place instead of guessing', () => {
    // In es-ES "." groups thousands: "1250.50" is not a valid amount, not 125 050 €.
    expect(parseMoney('1250.50', 'EUR', 'es-ES')).toBeNull();
    expect(parseMoney('12.5', 'EUR', 'es-ES')).toBeNull();
  });

  it('rejects more decimals than the currency has', () => {
    expect(parseMoney('1,234', 'EUR', 'es-ES')).toBeNull();
    expect(parseMoney('10,5', 'JPY', 'es-ES')).toBeNull();
  });

  it('rejects empty, negative, non-numeric and unsafe input', () => {
    for (const input of ['', '   ', '-5', 'abc', '1,2,3', '99999999999999999']) {
      expect(parseMoney(input, 'EUR', 'es-ES')).toBeNull();
    }
  });
});
