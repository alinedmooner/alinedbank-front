import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { AccountSummary } from '@ab/feature/accounts';
import { AccountsStore } from '@ab/feature/accounts';
import { AccountsPaymentAccounts } from './accounts-payment-accounts';

const ACCOUNT: AccountSummary = {
  id: 'acc_1',
  type: 'current',
  name: 'Everyday',
  currency: 'EUR',
  identifier: {
    kind: 'iban',
    value: 'ES9121000418450200051332',
    display: 'ES91 2100 0418 4502 0005 1332',
  },
  status: 'active',
  ledgerBalance: { amountMinor: 100, currency: 'EUR' },
  availableBalance: { amountMinor: 90, currency: 'EUR' },
};

describe('AccountsPaymentAccounts', () => {
  it('offers active accounts with their available balance and reloads them on refresh', async () => {
    const store = {
      accounts: signal<readonly AccountSummary[]>([
        ACCOUNT,
        { ...ACCOUNT, id: 'acc_2', status: 'blocked' },
      ]),
      load: vi.fn<(options?: { force?: boolean }) => Promise<void>>(() => Promise.resolve()),
    };
    TestBed.configureTestingModule({
      providers: [AccountsPaymentAccounts, { provide: AccountsStore, useValue: store }],
    });
    const adapter = TestBed.inject(AccountsPaymentAccounts);

    expect(adapter.options()).toEqual([
      {
        id: 'acc_1',
        name: 'Everyday',
        currency: 'EUR',
        available: { amountMinor: 90, currency: 'EUR' },
      },
    ]);
    await adapter.refresh();
    expect(store.load).toHaveBeenCalledWith({ force: true });
  });
});
