import { effect, inject, untracked } from '@angular/core';
import { patchState, signalStore, withHooks, withMethods, withState } from '@ngrx/signals';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type { Beneficiary, BeneficiaryDraft } from './payment';
import { BeneficiariesApi } from './beneficiaries-api';

/** Loading state of the list. */
export type BeneficiariesStatus = 'idle' | 'loading' | 'loaded' | 'error';

/** State held by the {@link BeneficiariesStore}. */
interface BeneficiariesState {
  /** Saved beneficiaries, by name. */
  readonly beneficiaries: readonly Beneficiary[];
  /** Loading state. */
  readonly status: BeneficiariesStatus;
  /** Error of the last failed request. */
  readonly error: ApiError | null;
}

/** State before loading and after the session ends. */
const INITIAL_STATE: BeneficiariesState = { beneficiaries: [], status: 'idle', error: null };

/**
 * Sorts beneficiaries by name in the customer's language.
 *
 * @param items - Beneficiaries.
 * @returns A sorted copy.
 */
function byName(items: readonly Beneficiary[]): Beneficiary[] {
  return items.toSorted((a, b) => a.name.localeCompare(b.name));
}

/**
 * The customer's saved beneficiaries, shared by the transfer form and the beneficiaries page,
 * loaded once per session and cleared when it ends.
 *
 * @pattern Facade over the beneficiaries API, as an NgRx SignalStore.
 */
export const BeneficiariesStore = signalStore(
  { providedIn: 'root' },
  withState(INITIAL_STATE),
  withMethods((store) => {
    const api = inject(BeneficiariesApi);
    const fail = (error: unknown): void =>
      patchState(store, {
        status: 'error',
        error: error instanceof ApiError ? error : new ApiError('unknown', 0),
      });
    return {
      /**
       * Loads the beneficiaries unless already loaded.
       *
       * @returns Resolves once loaded or failed.
       */
      async load(): Promise<void> {
        if (store.status() === 'loading' || store.status() === 'loaded') {
          return;
        }
        patchState(store, { status: 'loading', error: null });
        try {
          patchState(store, { beneficiaries: byName(await api.list()), status: 'loaded' });
        } catch (error: unknown) {
          fail(error);
        }
      },

      /**
       * Saves a beneficiary.
       *
       * @param draft - Name and account.
       * @returns The saved beneficiary, or `null` when it failed (see `error`).
       */
      async add(draft: BeneficiaryDraft): Promise<Beneficiary | null> {
        try {
          const created = await api.create(draft);
          patchState(store, {
            beneficiaries: byName([...store.beneficiaries(), created]),
            error: null,
          });
          return created;
        } catch (error: unknown) {
          patchState(store, {
            error: error instanceof ApiError ? error : new ApiError('unknown', 0),
          });
          return null;
        }
      },

      /**
       * Deletes a beneficiary.
       *
       * @param id - Beneficiary identifier.
       * @returns Whether it was deleted.
       */
      async remove(id: string): Promise<boolean> {
        try {
          await api.remove(id);
          patchState(store, {
            beneficiaries: store.beneficiaries().filter((item) => item.id !== id),
            error: null,
          });
          return true;
        } catch (error: unknown) {
          patchState(store, {
            error: error instanceof ApiError ? error : new ApiError('unknown', 0),
          });
          return false;
        }
      },

      /** Forgets every beneficiary. */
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

/** Instance type of the {@link BeneficiariesStore}. */
export type BeneficiariesStore = InstanceType<typeof BeneficiariesStore>;
