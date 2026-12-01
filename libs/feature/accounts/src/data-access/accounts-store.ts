import { effect, inject, untracked } from '@angular/core';
import { patchState, signalStore, withHooks, withMethods, withState } from '@ngrx/signals';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type { AccountSummary, CurrencyTotal } from './account';
import { AccountsApi } from './accounts-api';

/** Loading state of the account list. */
export type AccountsStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** State held by the {@link AccountsStore}. */
interface AccountsState {
  /** The customer's accounts. */
  readonly accounts: readonly AccountSummary[];
  /** Per-currency totals computed by the back-end. */
  readonly totals: readonly CurrencyTotal[];
  /** Loading state. */
  readonly status: AccountsStatus;
  /** Error of the last failed load. */
  readonly error: ApiError | null;
}

/** Options of {@link AccountsStore.load}. */
export interface LoadAccountsOptions {
  /** Reload even when the accounts are already loaded. */
  readonly force?: boolean;
}

/** State before loading and after the session ends. */
const INITIAL_STATE: AccountsState = { accounts: [], totals: [], status: 'idle', error: null };

/**
 * The customer's accounts, shared by the dashboard and the accounts pages and loaded once per
 * session. The cache is cleared as soon as the session ends, so one customer's data never shows
 * for the next.
 *
 * @pattern Facade over the accounts API, as an NgRx SignalStore.
 */
export const AccountsStore = signalStore(
  { providedIn: 'root' },
  withState(INITIAL_STATE),
  withMethods((store) => {
    const api = inject(AccountsApi);
    return {
      /**
       * Loads the accounts unless they are already loaded.
       *
       * @param options - `force` reloads even when loaded.
       * @returns Resolves once loaded or failed.
       */
      async load(options: LoadAccountsOptions = {}): Promise<void> {
        if (store.status() === 'loading' || (store.status() === 'loaded' && !options.force)) {
          return;
        }
        patchState(store, { status: 'loading', error: null });
        try {
          const list = await api.list();
          patchState(store, { accounts: list.accounts, totals: list.totals, status: 'loaded' });
        } catch (error: unknown) {
          patchState(store, {
            ...INITIAL_STATE,
            status: 'error',
            error: error instanceof ApiError ? error : new ApiError('unknown', 0),
          });
        }
      },

      /**
       * Finds a loaded account.
       *
       * @param id - Account identifier.
       * @returns The account, if loaded.
       */
      findAccount(id: string): AccountSummary | undefined {
        return store.accounts().find((account) => account.id === id);
      },

      /** Forgets every account. */
      reset(): void {
        patchState(store, INITIAL_STATE);
      },
    };
  }),
  withHooks({
    onInit(store) {
      const session = inject(SessionStore);
      effect(() => {
        if (session.status() !== 'authenticated') {
          untracked(() => store.reset());
        }
      });
    },
  }),
);

/** Instance type of the {@link AccountsStore}. */
export type AccountsStore = InstanceType<typeof AccountsStore>;
