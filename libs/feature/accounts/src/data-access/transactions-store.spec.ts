import { TestBed } from '@angular/core/testing';
import { ApiError } from '@ab/shared/data-access';
import { transaction } from '../testing/fixtures';
import type { TransactionPage, TransactionQuery } from './account';
import { AccountsApi } from './accounts-api';
import { TransactionsStore } from './transactions-store';

interface Deferred {
  resolve(page: TransactionPage): void;
  reject(error: unknown): void;
}

function setup() {
  const calls: { id: string; query: TransactionQuery; deferred: Deferred }[] = [];
  const api = {
    transactions: vi.fn<(id: string, query: TransactionQuery) => Promise<TransactionPage>>(
      (id, query) =>
        new Promise<TransactionPage>((resolve, reject) => {
          calls.push({ id, query, deferred: { resolve, reject } });
        }),
    ),
  };
  TestBed.configureTestingModule({
    providers: [TransactionsStore, { provide: AccountsApi, useValue: api }],
  });
  return { store: TestBed.inject(TransactionsStore), api, calls };
}

const page = (ids: string[], nextCursor: string | null): TransactionPage => ({
  items: ids.map((id) => transaction({ id })),
  nextCursor,
  hasMore: nextCursor !== null,
});

describe('TransactionsStore', () => {
  it('loads the first page of an account', async () => {
    const { store, calls } = setup();

    const loading = store.load('acc_1');
    expect(store.status()).toBe('loading');
    calls[0]?.deferred.resolve(page(['t1', 't2'], 'c2'));
    await loading;

    expect(calls[0]?.query).toEqual({ limit: 20 });
    expect(store.items().map((item) => item.id)).toEqual(['t1', 't2']);
    expect(store.hasMore()).toBe(true);
    expect(store.status()).toBe('loaded');
  });

  it('appends the next page with the cursor', async () => {
    const { store, calls } = setup();
    const first = store.load('acc_1');
    calls[0]?.deferred.resolve(page(['t1'], 'c2'));
    await first;

    const more = store.loadMore();
    expect(store.status()).toBe('loading-more');
    calls[1]?.deferred.resolve(page(['t2'], null));
    await more;

    expect(calls[1]?.query).toEqual({ limit: 20, cursor: 'c2' });
    expect(store.items().map((item) => item.id)).toEqual(['t1', 't2']);
    expect(store.hasMore()).toBe(false);
  });

  it('restarts from the first page when the filters change', async () => {
    const { store, calls } = setup();
    const first = store.load('acc_1');
    calls[0]?.deferred.resolve(page(['t1'], 'c2'));
    await first;

    const filtered = store.applyFilters({ direction: 'credit', q: 'nómina', from: '', to: '' });
    calls[1]?.deferred.resolve(page(['t9'], null));
    await filtered;

    expect(calls[1]?.query).toEqual({
      limit: 20,
      direction: 'credit',
      q: 'nómina',
      from: '',
      to: '',
    });
    expect(store.items().map((item) => item.id)).toEqual(['t9']);
  });

  it('ignores a response overtaken by a newer request', async () => {
    const { store, calls } = setup();
    const stale = store.load('acc_1');
    const fresh = store.applyFilters({ direction: 'debit', q: '', from: '', to: '' });

    calls[1]?.deferred.resolve(page(['fresh'], null));
    await fresh;
    calls[0]?.deferred.resolve(page(['stale'], null));
    await stale;

    expect(store.items().map((item) => item.id)).toEqual(['fresh']);
  });

  it('keeps the error and the loaded items when a page fails', async () => {
    const { store, calls } = setup();
    const first = store.load('acc_1');
    calls[0]?.deferred.resolve(page(['t1'], 'c2'));
    await first;

    const more = store.loadMore();
    calls[1]?.deferred.reject(new ApiError('network', 0));
    await more;

    expect(store.status()).toBe('error');
    expect(store.error()?.kind).toBe('network');
    expect(store.items().map((item) => item.id)).toEqual(['t1']);
  });

  it('does not load more when there is nothing more', async () => {
    const { store, calls, api } = setup();
    const first = store.load('acc_1');
    calls[0]?.deferred.resolve(page(['t1'], null));
    await first;

    await store.loadMore();

    expect(api.transactions).toHaveBeenCalledOnce();
  });
});
