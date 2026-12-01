import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type {
  AccountSummary,
  AccountsStatus,
  CurrencyTotal,
  TransactionPage,
  TransactionQuery,
} from '@ab/feature/accounts';
import { AccountsApi, AccountsStore } from '@ab/feature/accounts';
import { DashboardPage } from './dashboard-page';

const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });

function account(id: string, name: string): AccountSummary {
  return {
    id,
    type: 'current',
    name,
    currency: 'EUR',
    identifier: {
      kind: 'iban',
      value: 'ES9121000418450200051332',
      display: 'ES91 2100 0418 4502 0005 1332',
    },
    status: 'active',
    ledgerBalance: EUR(100),
    availableBalance: EUR(100),
  };
}

const RECENT: TransactionPage = {
  items: Array.from({ length: 5 }, (_, index) => ({
    id: `t${index}`,
    status: 'booked',
    direction: 'debit',
    amount: EUR(1000),
    signedAmount: EUR(-1000),
    description: 'Card payment',
    counterpartyName: `Shop ${index}`,
    createdAt: '2026-11-30T10:00:00Z',
    bookedAt: '2026-11-30T10:00:00Z',
    valueDate: '2026-11-30',
    reference: null,
    category: null,
    balanceAfter: EUR(100),
  })),
  nextCursor: 'c2',
  hasMore: true,
};

async function render(
  status: AccountsStatus,
  accounts: AccountSummary[] = [],
  error: ApiError | null = null,
) {
  const store = {
    status: signal(status),
    accounts: signal<readonly AccountSummary[]>(accounts),
    totals: signal<readonly CurrencyTotal[]>(
      accounts.length > 0
        ? [{ currency: 'EUR', ledger: EUR(1_045_075), available: EUR(1_030_075) }]
        : [],
    ),
    error: signal(error),
    load: vi.fn<(options?: { force?: boolean }) => Promise<void>>(() => Promise.resolve()),
  };
  const api = {
    transactions: vi.fn<(id: string, query: TransactionQuery) => Promise<TransactionPage>>(() =>
      Promise.resolve(RECENT),
    ),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AccountsStore, useValue: store },
      { provide: AccountsApi, useValue: api },
      { provide: SessionStore, useValue: { session: signal({ displayName: 'Ana' }) } },
    ],
  });
  const fixture = TestBed.createComponent(DashboardPage);
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  return { root: fixture.nativeElement as HTMLElement, store, api };
}

describe('DashboardPage', () => {
  it('greets the customer and loads the accounts', async () => {
    const { root, store } = await render('loading');

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Hello, Ana.');
    expect(store.load).toHaveBeenCalledOnce();
    expect(root.querySelector('[ab-loader]')).not.toBeNull();
  });

  it('shows the total available computed by the back-end', async () => {
    const { root } = await render('loaded', [account('acc_1', 'Everyday')]);

    expect(root.querySelector('[data-test="total"]')?.textContent?.trim()).toBe('€10,300.75');
  });

  it('shows up to three accounts and links to all of them', async () => {
    const { root } = await render('loaded', [
      account('acc_1', 'Everyday'),
      account('acc_2', 'Rainy day'),
      account('acc_3', 'Holidays'),
      account('acc_4', 'Car'),
    ]);

    expect(root.querySelectorAll('ab-account-card')).toHaveLength(3);
    expect(root.querySelector('a[href="/accounts"]')?.textContent?.trim()).toBe('All accounts');
  });

  it('shows the latest five transactions of the first account', async () => {
    const { root, api } = await render('loaded', [
      account('acc_1', 'Everyday'),
      account('acc_2', 'Rainy day'),
    ]);

    expect(api.transactions).toHaveBeenCalledWith('acc_1', { limit: 5 });
    expect(root.querySelectorAll('ab-transaction-row')).toHaveLength(5);
    expect(
      root.querySelector('ab-section-action a[href="/accounts/acc_1"]')?.textContent?.trim(),
    ).toBe('See all transactions');
  });

  it('says when there are no accounts', async () => {
    const { root, api } = await render('loaded', []);

    expect(root.querySelector('[data-test="empty"]')?.textContent?.trim()).toBe(
      'You have no accounts yet.',
    );
    expect(api.transactions).not.toHaveBeenCalled();
  });

  it('explains a failure and retries', async () => {
    const { root, store } = await render(
      'error',
      [],
      new ApiError('problem', 503, { title: 'We could not load your accounts.', status: 503 }),
    );

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'We could not load your accounts.',
    );
    (root.querySelector('[data-test="retry"]') as HTMLButtonElement).click();
    expect(store.load).toHaveBeenLastCalledWith({ force: true });
  });
});
