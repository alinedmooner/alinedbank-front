import { formatIban, ibanCountry, isValidIban, normalizeIban } from './iban';

describe('isValidIban', () => {
  it.each([
    'ES91 2100 0418 4502 0005 1332',
    'ES9121000418450200051332',
    'es91 2100 0418 4502 0005 1332',
    'DE89 3704 0044 0532 0130 00',
    'GB82 WEST 1234 5698 7654 32',
    'FR14 2004 1010 0505 0001 3M02 606',
  ])('accepts %s', (iban) => {
    expect(isValidIban(iban)).toBe(true);
  });

  it.each([
    ['a wrong check digit', 'ES91 2100 0418 4502 0005 1333'],
    ['a wrong length for the country', 'ES91 2100 0418 4502 0005 133'],
    ['an unknown country', 'XX91 2100 0418 4502 0005 1332'],
    ['letters in the check digits', 'ESAB 2100 0418 4502 0005 1332'],
    ['symbols', 'ES91-2100-0418-4502-0005-1332'],
    ['an empty value', ''],
  ])('rejects %s', (_case, iban) => {
    expect(isValidIban(iban)).toBe(false);
  });
});

describe('IBAN helpers', () => {
  it('normalizes to upper case without spaces', () => {
    expect(normalizeIban(' es91 2100 0418 4502 0005 1332 ')).toBe('ES9121000418450200051332');
  });

  it('groups in blocks of four for display', () => {
    expect(formatIban('ES9121000418450200051332')).toBe('ES91 2100 0418 4502 0005 1332');
    expect(formatIban('fr1420041010050500013m02606')).toBe('FR14 2004 1010 0505 0001 3M02 606');
  });

  it('reads the country code', () => {
    expect(ibanCountry('ES91 2100 0418 4502 0005 1332')).toBe('ES');
  });
});
