import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiError } from '@ab/shared/data-access';
import type { AccountSummary, CurrencyTotal } from '../data-access/account';
import type { AccountsStatus } from '../data-access/accounts-store';
import { AccountsStore } from '../data-access/accounts-store';
import { EVERYDAY } from '../testing/fixtures';
import { AccountsPage } from './accounts-page';

function setup() {
  const store = {
    status: signal<AccountsStatus>('loading'),
    accounts: signal<readonly AccountSummary[]>([]),
    totals: signal<readonly CurrencyTotal[]>([]),
    error: signal<ApiError | null>(null),
    load: vi.fn<(options?: { force?: boolean }) => Promise<void>>(() => Promise.resolve()),
  };
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AccountsStore, useValue: store }],
  });
  const fixture = TestBed.createComponent(AccountsPage);
  return { store, fixture, root: fixture.nativeElement as HTMLElement };
}

describe('AccountsPage', () => {
  it('loads the accounts and shows the loader meanwhile', async () => {
    const { store, fixture, root } = setup();
    await fixture.whenStable();

    expect(store.load).toHaveBeenCalledOnce();
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Accounts');
    expect(root.querySelector('[ab-loader]')).not.toBeNull();
  });

  it('lists one card per account and the total per currency', async () => {
    const { store, fixture, root } = setup();
    store.status.set('loaded');
    store.accounts.set([
      EVERYDAY,
      { ...EVERYDAY, id: 'acc_2', name: 'Rainy day', type: 'savings' },
    ]);
    store.totals.set([
      {
        currency: 'EUR',
        ledger: { amountMinor: 1_045_075, currency: 'EUR' },
        available: { amountMinor: 1_030_075, currency: 'EUR' },
      },
    ]);
    await fixture.whenStable();

    expect(root.querySelectorAll('ab-account-card')).toHaveLength(2);
    expect(root.querySelector('[data-test="total"]')?.textContent?.trim()).toBe('€10,300.75');
  });

  it('explains an error and retries', async () => {
    const { store, fixture, root } = setup();
    store.status.set('error');
    store.error.set(
      new ApiError('problem', 503, { title: 'We could not load your accounts.', status: 503 }),
    );
    await fixture.whenStable();

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'We could not load your accounts.',
    );
    (root.querySelector('[data-test="retry"]') as HTMLButtonElement).click();
    expect(store.load).toHaveBeenLastCalledWith({ force: true });
  });

  it('says so when there are no accounts', async () => {
    const { store, fixture, root } = setup();
    store.status.set('loaded');
    await fixture.whenStable();

    expect(root.querySelector('[data-test="empty"]')?.textContent?.trim()).toBe(
      'You have no accounts yet.',
    );
  });
});
