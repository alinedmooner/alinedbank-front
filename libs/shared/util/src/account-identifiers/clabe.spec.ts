import { clabeBankCode, clabeCheckDigit, formatClabe, isValidClabe } from './clabe';

describe('CLABE', () => {
  it('computes the check digit with the 3-7-1 weights', () => {
    expect(clabeCheckDigit('03218000011835971')).toBe(9);
    expect(clabeCheckDigit('00218001234567890')).toBe(6);
  });

  it.each(['032180000118359719', '012180012345678909', '002 180 01234567890 6'])(
    'accepts %s',
    (clabe) => {
      expect(isValidClabe(clabe)).toBe(true);
    },
  );

  it.each([
    ['a wrong check digit', '032180000118359710'],
    ['17 digits', '03218000011835971'],
    ['letters', '03218000011835971A'],
    ['an empty value', ''],
  ])('rejects %s', (_case, clabe) => {
    expect(isValidClabe(clabe)).toBe(false);
  });

  it('groups bank, branch, account and check digit for display', () => {
    expect(formatClabe('032180000118359719')).toBe('032 180 00011835971 9');
  });

  it('reads the bank code', () => {
    expect(clabeBankCode('032180000118359719')).toBe('032');
  });
});
