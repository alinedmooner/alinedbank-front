import { isValidCurp, isValidSpanishTaxId, normalizeTaxId } from './tax-id';

describe('isValidSpanishTaxId', () => {
  it.each(['12345678Z', '48151623L', 'X1234567L', 'Y7654321G', '12345678-z', ' x1234567l '])(
    'accepts the DNI or NIE %s',
    (value) => {
      expect(isValidSpanishTaxId(value)).toBe(true);
    },
  );

  it.each([
    ['a wrong control letter', '12345678A'],
    ['a NIE with a wrong letter', 'X1234567A'],
    ['too few digits', '1234567Z'],
    ['an unknown prefix', 'W1234567L'],
    ['an empty value', ''],
  ])('rejects %s', (_case, value) => {
    expect(isValidSpanishTaxId(value)).toBe(false);
  });
});

describe('isValidCurp', () => {
  it.each(['GODE561231HDFRRN00', 'MAPA900215MJCRRN03', 'lopa010101hdfprl06'])(
    'accepts %s',
    (value) => {
      expect(isValidCurp(value)).toBe(true);
    },
  );

  it.each([
    ['a wrong check digit', 'GODE561231HDFRRN01'],
    ['an impossible month', 'GODE561331HDFRRN00'],
    ['an unknown state', 'GODE561231HXXRRN00'],
    ['17 characters', 'GODE561231HDFRRN0'],
  ])('rejects %s', (_case, value) => {
    expect(isValidCurp(value)).toBe(false);
  });
});

describe('normalizeTaxId', () => {
  it('upper-cases and removes spaces and dashes', () => {
    expect(normalizeTaxId(' 12345678-z ')).toBe('12345678Z');
  });
});
