import { TestBed } from '@angular/core/testing';
import { transaction } from '../testing/fixtures';
import type { Transaction } from '../data-access/account';
import { TransactionRow } from './transaction-row';

async function render(value: Transaction) {
  const fixture = TestBed.createComponent(TransactionRow);
  fixture.componentRef.setInput('transaction', value);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('TransactionRow', () => {
  it('shows the counterparty, the description and a signed amount', async () => {
    const row = await render(transaction());

    expect(row.querySelector('[data-test="title"]')?.textContent?.trim()).toBe('Mercadona');
    expect(row.querySelector('[data-test="subtitle"]')?.textContent?.trim()).toBe('Card payment');
    expect(row.querySelector('[data-test="amount"]')?.textContent?.trim()).toBe('-€42.50');
  });

  it('marks money in with a plus sign, not only colour', async () => {
    const row = await render(
      transaction({
        direction: 'credit',
        signedAmount: { amountMinor: 210_000, currency: 'EUR' },
        counterpartyName: 'Alined Labs SL',
        description: 'Nómina noviembre',
      }),
    );
    const amount = row.querySelector('[data-test="amount"]') as HTMLElement;

    expect(amount.textContent?.trim()).toBe('+€2,100.00');
    expect(amount.classList).toContain('ab-transaction__amount--credit');
  });

  it('falls back to the description when there is no counterparty', async () => {
    const row = await render(transaction({ counterpartyName: null }));

    expect(row.querySelector('[data-test="title"]')?.textContent?.trim()).toBe('Card payment');
    expect(row.querySelector('[data-test="subtitle"]')).toBeNull();
  });

  it('labels pending and reversed transactions', async () => {
    expect(
      (await render(transaction({ status: 'pending' })))
        .querySelector('ab-badge')
        ?.textContent?.trim(),
    ).toBe('Pending');
    TestBed.resetTestingModule();
    const reversed = await render(transaction({ status: 'reversed' }));
    expect(reversed.querySelector('ab-badge')?.textContent?.trim()).toBe('Reversed');
    expect(reversed.querySelector('[data-test="amount"]')?.tagName).toBe('S');
  });
});
