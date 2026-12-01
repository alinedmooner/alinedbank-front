import { maskAccountNumber } from './mask';

describe('maskAccountNumber', () => {
  it('keeps only the last four characters', () => {
    expect(maskAccountNumber('ES91 2100 0418 4502 0005 1332')).toBe('•••• 1332');
    expect(maskAccountNumber('032180000118359719')).toBe('•••• 9719');
  });

  it('masks short values entirely', () => {
    expect(maskAccountNumber('123')).toBe('••••');
  });
});
