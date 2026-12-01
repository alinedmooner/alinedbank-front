import { Clipboard } from '@angular/cdk/clipboard';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiError } from '@ab/shared/data-access';
import { ToastStore } from '@ab/shared/ui';
import { AccountsApi } from '../data-access/accounts-api';
import type { TransactionPage } from '../data-access/account';
import { EVERYDAY_DETAIL, transaction } from '../testing/fixtures';
import { AccountDetailPage } from './account-detail-page';

const FIRST_PAGE: TransactionPage = {
  items: [
    transaction({ id: 'p1', status: 'pending', bookedAt: null, counterpartyName: 'Repsol' }),
    transaction({ id: 'b1', counterpartyName: 'Mercadona' }),
  ],
  nextCursor: 'c2',
  hasMore: true,
};

async function render(
  get: (id: string) => Promise<unknown> = () => Promise.resolve(EVERYDAY_DETAIL),
) {
  const api = {
    get: vi.fn<(id: string) => Promise<unknown>>(get),
    transactions: vi.fn<(id: string, query: unknown) => Promise<TransactionPage>>(() =>
      Promise.resolve(FIRST_PAGE),
    ),
  };
  const clipboard = { copy: vi.fn<(text: string) => boolean>(() => true) };
  const toasts = { show: vi.fn<(options: { title: string }) => number>(() => 1) };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: AccountsApi, useValue: api },
      { provide: Clipboard, useValue: clipboard },
      { provide: ToastStore, useValue: toasts },
    ],
  });
  const fixture = TestBed.createComponent(AccountDetailPage);
  fixture.componentRef.setInput('accountId', 'acc_1');
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  return { root: fixture.nativeElement as HTMLElement, api, clipboard, toasts };
}

describe('AccountDetailPage', () => {
  it('loads the account named in the route', async () => {
    const { root, api } = await render();

    expect(api.get).toHaveBeenCalledWith('acc_1');
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Everyday');
  });

  it('links back to the account list', async () => {
    const { root } = await render();

    expect(root.querySelector('header a[href="/accounts"]')?.textContent?.trim()).toBe(
      'Back to accounts',
    );
  });

  it('shows both balances', async () => {
    const { root } = await render();

    expect(root.querySelector('[data-test="available"]')?.textContent?.trim()).toBe('€2,300.75');
    expect(root.querySelector('[data-test="ledger"]')?.textContent?.trim()).toBe('€2,450.75');
  });

  it('shows the IBAN in groups and copies it in electronic format', async () => {
    const { root, clipboard, toasts } = await render();

    expect(root.querySelector('[data-test="identifier"]')?.textContent?.trim()).toBe(
      'ES91 2100 0418 4502 0005 1332',
    );
    (root.querySelector('[data-test="copy"]') as HTMLButtonElement).click();

    expect(clipboard.copy).toHaveBeenCalledWith('ES9121000418450200051332');
    expect(toasts.show).toHaveBeenCalledWith(expect.objectContaining({ title: 'IBAN copied.' }));
  });

  it('lists the product details', async () => {
    const { root } = await render();
    const terms = [...root.querySelectorAll('dt')].map((term) => term.textContent?.trim());

    expect(terms).toEqual(['Product', 'Opened on', 'Currency']);
  });

  it('shows the transaction history in a tab, pending first, then by day', async () => {
    const { root, api } = await render();
    const tabs = [...root.querySelectorAll('[role="tab"]')].map((tab) => tab.textContent?.trim());
    const headings = [...root.querySelectorAll('[data-test="group"]')].map((heading) =>
      heading.textContent?.trim(),
    );

    expect(tabs).toEqual(['Transactions', 'Details']);
    expect(api.transactions).toHaveBeenCalledWith('acc_1', { limit: 20 });
    expect(headings[0]).toBe('Pending');
    expect(headings).toHaveLength(2);
    expect(root.querySelectorAll('ab-transaction-row')).toHaveLength(2);
  });

  it('loads the next page on request', async () => {
    const { root, api } = await render();

    (root.querySelector('[data-test="load-more"]') as HTMLButtonElement).click();

    expect(api.transactions).toHaveBeenLastCalledWith('acc_1', { limit: 20, cursor: 'c2' });
  });

  it('says when the account does not exist', async () => {
    const { root } = await render(() =>
      Promise.reject(new ApiError('problem', 404, { title: 'Account not found.', status: 404 })),
    );

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Account not found');
    expect(root.querySelector('a[href="/accounts"]')).not.toBeNull();
  });
});
