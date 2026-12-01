import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { ApiError, newIdempotencyKey } from '@ab/shared/data-access';
import { MARKET } from '@ab/shared/market';
import type { AuthorisationInput, Payment, PaymentDraft, PayeeVerification } from './payment';
import { BeneficiariesStore } from './beneficiaries-store';
import { PaymentsApi } from './payments-api';

/** Step of the transfer flow. */
export type TransferStep = 'form' | 'review' | 'authorise';

/** State held by the {@link TransferStore}. */
interface TransferState {
  /** Current step. */
  readonly step: TransferStep;
  /** Transfer being made. */
  readonly draft: PaymentDraft | null;
  /** Whether to save the payee as a beneficiary once sent. */
  readonly saveBeneficiary: boolean;
  /** Verification of payee result shown in the review. */
  readonly verification: PayeeVerification | null;
  /** Whether the customer accepted the risk of a name that does not match. */
  readonly acknowledged: boolean;
  /** Payment created, waiting for or past authorisation. */
  readonly payment: Payment | null;
  /** Idempotency key of the current intent (from review to creation). */
  readonly key: string | null;
  /** Whether a request is in flight. */
  readonly busy: boolean;
  /** Error of the last request. */
  readonly error: ApiError | null;
}

/** State of a new transfer. */
const INITIAL_STATE: TransferState = {
  step: 'form',
  draft: null,
  saveBeneficiary: false,
  verification: null,
  acknowledged: false,
  payment: null,
  key: null,
  busy: false,
  error: null,
};

/**
 * Normalizes any failure to an `ApiError`.
 *
 * @param error - Caught value.
 * @returns The error to keep.
 */
function asApiError(error: unknown): ApiError {
  return error instanceof ApiError ? error : new ApiError('unknown', 0);
}

/**
 * One transfer from form to authorisation: verifies the payee (where the market has
 * verification of payee), creates the payment with one idempotency key per intent (kept for
 * retries, renewed when the customer edits), and authorises it with strong customer
 * authentication. Provided by the transfer page.
 *
 * @pattern Page-scoped NgRx SignalStore implementing the transfer state machine.
 */
export const TransferStore = signalStore(
  withState(INITIAL_STATE),
  withComputed(({ verification, acknowledged }) => ({
    canConfirm: computed(() => verification()?.result !== 'no-match' || acknowledged()),
  })),
  withMethods((store) => {
    const api = inject(PaymentsApi);
    const beneficiaries = inject(BeneficiariesStore);
    const market = inject(MARKET);
    return {
      /**
       * Moves to the review, checking the payee name first where the market requires it.
       *
       * @param draft - Transfer from the form.
       * @param saveBeneficiary - Whether to save a new payee once sent.
       * @returns Resolves once the review is ready.
       */
      async review(draft: PaymentDraft, saveBeneficiary: boolean): Promise<void> {
        patchState(store, { busy: true, error: null });
        let verification: PayeeVerification | null = null;
        if (market.verifiesPayee) {
          try {
            verification = await api.verifyPayee(draft.creditorIdentifier, draft.creditorName);
          } catch {
            verification = { result: 'not-possible', matchedName: null };
          }
        }
        patchState(store, {
          step: 'review',
          draft,
          saveBeneficiary,
          verification,
          acknowledged: false,
          key: newIdempotencyKey(),
          busy: false,
        });
      },

      /** Adopts the holder name returned by verification of payee. */
      useMatchedName(): void {
        const draft = store.draft();
        const matchedName = store.verification()?.matchedName;
        if (draft && matchedName) {
          patchState(store, {
            draft: { ...draft, creditorName: matchedName },
            verification: { result: 'match', matchedName: null },
            key: newIdempotencyKey(),
          });
        }
      },

      /**
       * Records whether the customer accepts the risk of a non-matching name.
       *
       * @param acknowledged - The customer's choice.
       */
      acknowledge(acknowledged: boolean): void {
        patchState(store, { acknowledged });
      },

      /** Goes back to the form; the next review starts a new intent. */
      edit(): void {
        patchState(store, { step: 'form', key: null, verification: null, error: null });
      },

      /**
       * Creates the payment with the intent's idempotency key (reused on retries). Field
       * errors send the customer back to the form.
       *
       * @returns Resolves once created or failed.
       */
      async confirm(): Promise<void> {
        const draft = store.draft();
        const key = store.key();
        if (!draft || !key || !store.canConfirm()) {
          return;
        }
        patchState(store, { busy: true, error: null });
        try {
          const payment = await api.create(
            { ...draft, payeeVerification: store.verification()?.result ?? null },
            key,
          );
          patchState(store, { payment, step: 'authorise', busy: false });
        } catch (error: unknown) {
          const failure = asApiError(error);
          patchState(store, {
            busy: false,
            error: failure,
            ...(failure.status === 422 && failure.fieldErrors.length > 0
              ? { step: 'form' as const, key: null }
              : {}),
          });
        }
      },

      /**
       * Authorises the payment; saves the payee when asked.
       *
       * @param input - One-time code or passkey assertion.
       * @returns Whether the payment was authorised.
       */
      async authorise(input: AuthorisationInput): Promise<boolean> {
        const payment = store.payment();
        const draft = store.draft();
        if (!payment || !draft) {
          return false;
        }
        patchState(store, { busy: true, error: null });
        try {
          const authorised = await api.authorise(payment.id, input, newIdempotencyKey());
          patchState(store, { payment: authorised, busy: false });
          if (store.saveBeneficiary() && !draft.beneficiaryId) {
            await beneficiaries.add({
              name: draft.creditorName,
              identifier: draft.creditorIdentifier,
            });
          }
          return true;
        } catch (error: unknown) {
          patchState(store, { busy: false, error: asApiError(error) });
          return false;
        }
      },
    };
  }),
);

/** Instance type of the {@link TransferStore}. */
export type TransferStore = InstanceType<typeof TransferStore>;
