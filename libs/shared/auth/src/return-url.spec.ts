import { safeReturnUrl } from './return-url';

describe('safeReturnUrl', () => {
  it.each(['/accounts', '/payments/new?to=ben_1', '/accounts/1#transactions'])(
    'keeps the in-app path %s',
    (url) => {
      expect(safeReturnUrl(url)).toBe(url);
    },
  );

  it.each([
    ['an absolute URL', 'https://evil.example/phish'],
    ['a protocol-relative URL', '//evil.example'],
    ['a backslash trick', '/\\evil.example'],
    ['a javascript URL', 'javascript:alert(1)'],
    ['a relative path', 'accounts'],
    ['nothing', null],
    ['an empty value', ''],
  ])('replaces %s with the home page', (_case, url) => {
    expect(safeReturnUrl(url)).toBe('/');
  });
});
