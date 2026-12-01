import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ApiError } from '@ab/shared/data-access';
import type { Transaction, TransactionQuery } from './account';
import { AccountsApi } from './accounts-api';

/** Page size of the transaction history. */
const PAGE_SIZE = 20;

/** Filters chosen by the customer; `all` means both directions. */
export interface TransactionFilterValue {
  /** Money in, money out, or both. */
  readonly direction: 'all' | 'credit' | 'debit';
  /** Free text. */
  readonly q: string;
  /** Earliest date, ISO 8601, or empty. */
  readonly from: string;
  /** Latest date, ISO 8601, or empty. */
  readonly to: string;
}

/** Loading state of the history. */
export type TransactionsStatus = 'idle' | 'loading' | 'loading-more' | 'loaded' | 'error';

/** State held by the {@link TransactionsStore}. */
interface TransactionsState {
  /** Account whose history is shown. */
  readonly accountId: string | null;
  /** Filters in force, or `null` before the customer sets any. */
  readonly filters: TransactionFilterValue | null;
  /** Transactions loaded so far, in API order. */
  readonly items: readonly Transaction[];
  /** Cursor of the next page. */
  readonly nextCursor: string | null;
  /** Whether more transactions exist. */
  readonly hasMore: boolean;
  /** Loading state. */
  readonly status: TransactionsStatus;
  /** Error of the last failed request. */
  readonly error: ApiError | null;
}

/** State before the first load. */
const INITIAL_STATE: TransactionsState = {
  accountId: null,
  filters: null,
  items: [],
  nextCursor: null,
  hasMore: false,
  status: 'idle',
  error: null,
};

/**
 * Builds the API query from the filters, dropping `all`.
 *
 * @param filters - Filters in force.
 * @param cursor - Cursor of the page to read, if not the first.
 * @returns The query for {@link AccountsApi.transactions}.
 */
function toQuery(filters: TransactionFilterValue | null, cursor: string | null): TransactionQuery {
  const { direction, ...rest } = filters ?? { direction: 'all' };
  return {
    limit: PAGE_SIZE,
    ...(cursor ? { cursor } : {}),
    ...(direction === 'all' ? {} : { direction }),
    ...rest,
  };
}

/**
 * Transaction history of one account, page by page, with filters. Provided by the page that
 * shows it, so each account page has its own history.
 *
 * Every request carries a sequence number; a response that arrives after a newer request was
 * made is dropped, so fast filter changes never show stale results.
 *
 * @pattern Page-scoped NgRx SignalStore.
 */
export const TransactionsStore = signalStore(
  withState(INITIAL_STATE),
  withMethods((store) => {
    const api = inject(AccountsApi);
    let sequence = 0;

    const fetch = async (append: boolean): Promise<void> => {
      const accountId = store.accountId();
      if (!accountId) {
        return;
      }
      const request = ++sequence;
      const cursor = append ? store.nextCursor() : null;
      patchState(store, { status: append ? 'loading-more' : 'loading', error: null });
      try {
        const page = await api.transactions(accountId, toQuery(store.filters(), cursor));
        if (request !== sequence) {
          return;
        }
        patchState(store, {
          items: append ? [...store.items(), ...page.items] : page.items,
          nextCursor: page.nextCursor,
          hasMore: page.hasMore,
          status: 'loaded',
        });
      } catch (error: unknown) {
        if (request !== sequence) {
          return;
        }
        patchState(store, {
          status: 'error',
          error: error instanceof ApiError ? error : new ApiError('unknown', 0),
        });
      }
    };

    return {
      /**
       * Shows the first page of an account's history with the current filters.
       *
       * @param accountId - Account identifier.
       * @returns Resolves once loaded or failed.
       */
      load(accountId: string): Promise<void> {
        patchState(store, { accountId, items: [], nextCursor: null, hasMore: false });
        return fetch(false);
      },

      /**
       * Applies new filters and shows the first page again.
       *
       * @param filters - Filters chosen by the customer.
       * @returns Resolves once loaded or failed.
       */
      applyFilters(filters: TransactionFilterValue): Promise<void> {
        patchState(store, { filters, nextCursor: null });
        return fetch(false);
      },

      /**
       * Appends the next page, if there is one and nothing is loading.
       *
       * @returns Resolves once loaded or failed.
       */
      loadMore(): Promise<void> {
        if (!store.hasMore() || store.status() !== 'loaded') {
          return Promise.resolve();
        }
        return fetch(true);
      },
    };
  }),
);

/** Instance type of the {@link TransactionsStore}. */
export type TransactionsStore = InstanceType<typeof TransactionsStore>;
