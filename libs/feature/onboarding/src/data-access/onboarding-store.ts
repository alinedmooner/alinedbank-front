import { computed, effect, inject, untracked } from '@angular/core';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type {
  ConsentsChoice,
  OnboardingState,
  PersonalDetailsForm,
  VerificationSession,
} from './onboarding';
import { OnboardingApi } from './onboarding-api';

/** State held by the {@link OnboardingStore}. */
interface OnboardingStoreState {
  /** Latest onboarding state from the API. */
  readonly onboarding: OnboardingState | null;
  /** Whether a request is in flight. */
  readonly busy: boolean;
  /** Error of the last failed request; field errors feed the forms. */
  readonly error: ApiError | null;
}

/** State before loading and after the session ends. */
const INITIAL_STATE: OnboardingStoreState = { onboarding: null, busy: false, error: null };

/**
 * The signed-in customer's onboarding: current state, next step, and the commands of each step.
 * When the API reports the customer active, the session is reloaded so the banking area opens.
 * Cleared when the session ends.
 *
 * @pattern Facade over the onboarding API, as an NgRx SignalStore.
 */
export const OnboardingStore = signalStore(
  { providedIn: 'root' },
  withState(INITIAL_STATE),
  withComputed(({ onboarding }) => ({
    step: computed(() => onboarding()?.step ?? null),
    canSubmit: computed(() => onboarding()?.canSubmit ?? false),
  })),
  withMethods((store) => {
    const api = inject(OnboardingApi);
    const session = inject(SessionStore);

    const run = async (request: () => Promise<OnboardingState>): Promise<boolean> => {
      patchState(store, { busy: true, error: null });
      try {
        const onboarding = await request();
        if (onboarding.step === 'done') {
          // Refresh the session first: the page leaves for the bank as soon as the step is
          // `done`, and the route guards must already see the customer as active.
          await session.load();
        }
        patchState(store, { onboarding, busy: false });
        return true;
      } catch (error: unknown) {
        patchState(store, {
          busy: false,
          error: error instanceof ApiError ? error : new ApiError('unknown', 0),
        });
        return false;
      }
    };

    return {
      /**
       * Reads the onboarding state.
       *
       * @returns Whether it loaded.
       */
      load: (): Promise<boolean> => run(() => api.get()),

      /**
       * Saves the personal details.
       *
       * @param form - Personal details as edited.
       * @returns Whether they were accepted; on `false`, `error` has the field errors.
       */
      savePersonalDetails: (form: PersonalDetailsForm): Promise<boolean> =>
        run(() => api.savePersonalDetails(form)),

      /**
       * Starts identity verification.
       *
       * @returns The verification session, or `null` when it could not start.
       */
      async startIdentityVerification(): Promise<VerificationSession | null> {
        patchState(store, { busy: true, error: null });
        try {
          const verification = await api.startIdentityVerification();
          const current = store.onboarding();
          patchState(store, {
            busy: false,
            onboarding: current ? { ...current, identityVerification: 'in-progress' } : current,
          });
          return verification;
        } catch (error: unknown) {
          patchState(store, {
            busy: false,
            error: error instanceof ApiError ? error : new ApiError('unknown', 0),
          });
          return null;
        }
      },

      /**
       * Records consents.
       *
       * @param choice - Accepted versions and marketing choice.
       * @returns Whether they were recorded.
       */
      saveConsents: (choice: ConsentsChoice): Promise<boolean> =>
        run(() => api.saveConsents(choice)),

      /**
       * Submits the application.
       *
       * @returns Whether it was submitted.
       */
      submit: (): Promise<boolean> => run(() => api.submit()),

      /** Forgets the onboarding state. */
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

/** Instance type of the {@link OnboardingStore}. */
export type OnboardingStore = InstanceType<typeof OnboardingStore>;
