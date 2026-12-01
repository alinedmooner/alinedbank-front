import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MoneyPipe } from './money-pipe';

function pipeFor(locale: string): MoneyPipe {
  TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: locale }] });
  return TestBed.runInInjectionContext(() => new MoneyPipe());
}

describe('MoneyPipe', () => {
  it('formats an amount for the application locale', () => {
    expect(pipeFor('es-ES').transform({ amountMinor: 123_456, currency: 'EUR' })).toBe('1234,56 €');
  });

  it('passes options through', () => {
    expect(
      pipeFor('en-GB').transform({ amountMinor: 2500, currency: 'EUR' }, { sign: 'always' }),
    ).toBe('+€25.00');
  });

  it('renders nothing for a missing amount', () => {
    const pipe = pipeFor('en-GB');

    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
