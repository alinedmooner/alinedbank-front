import { HttpClient } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { API_BASE_URL, ApiError } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import { AuthFlow } from './auth-flow';
import { safeReturnUrl } from './return-url';
import type { Session, SessionDto } from './session';
import { toSession } from './session';

/** Whether the customer is signed in; `unknown` until the session has been checked. */
export type SessionStatus = 'unknown' | 'authenticated' | 'anonymous';

/** Why a session ended, shown on the sign-in page. */
export type SessionEndReason = 'signed-out' | 'expired' | 'idle';

/** State held by the {@link SessionStore}. */
interface SessionState {
  /** Whether the customer is signed in. */
  readonly status: SessionStatus;
  /** The session, when signed in. */
  readonly session: Session | null;
  /** Why the last session ended. */
  readonly endReason: SessionEndReason | null;
}

/** State before the session is checked. */
const INITIAL_STATE: SessionState = { status: 'unknown', session: null, endReason: null };

/**
 * The customer's session: whether they are signed in, who they are, and the commands that start
 * and end the session.
 *
 * @pattern Facade over the session API and the sign-in flow, as an NgRx SignalStore.
 */
export const SessionStore = signalStore(
  { providedIn: 'root' },
  withState(INITIAL_STATE),
  withComputed(({ status }) => ({
    isAuthenticated: computed(() => status() === 'authenticated'),
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    const baseUrl = inject(API_BASE_URL);
    const flow = inject(AuthFlow);
    const router = inject(Router);
    let pending: Promise<void> | null = null;

    const fetchSession = async (): Promise<void> => {
      try {
        const dto = await firstValueFrom(http.get<SessionDto>(`${baseUrl}/session`));
        patchState(store, { status: 'authenticated', session: toSession(dto), endReason: null });
      } catch (error: unknown) {
        if (error instanceof ApiError && error.isUnauthorized) {
          patchState(store, { status: 'anonymous', session: null });
          return;
        }
        throw error;
      } finally {
        pending = null;
      }
    };

    const load = (): Promise<void> => {
      pending ??= fetchSession();
      return pending;
    };

    return {
      /**
       * Checks the session with the API. Concurrent calls share one request.
       *
       * @returns Resolves once the status is known.
       */
      load,

      /**
       * Signs the customer in, then opens the page they were going to.
       *
       * @param returnUrl - Requested page; anything that is not a safe in-app path becomes `/`.
       * @returns Resolves once signed in (immediately unloading the page for the BFF flow).
       */
      async signIn(returnUrl: string | null): Promise<void> {
        const target = safeReturnUrl(returnUrl);
        await flow.start(target);
        await load();
        if (store.status() === 'authenticated') {
          await router.navigateByUrl(target);
        }
      },

      /**
       * Registers a new customer, then opens onboarding once they are signed in.
       *
       * @returns Resolves once registered (immediately unloading the page for the BFF flow).
       */
      async register(): Promise<void> {
        await flow.register();
        await load();
        if (store.status() === 'authenticated') {
          await router.navigateByUrl('/onboarding');
        }
      },

      /**
       * Signs the customer out on the server and forgets the session.
       *
       * @returns Resolves once signed out.
       */
      async signOut(): Promise<void> {
        await flow.signOut();
        patchState(store, { status: 'anonymous', session: null, endReason: 'signed-out' });
      },

      /**
       * Forgets a session the server no longer accepts, or that timed out.
       *
       * @param reason - Why the session ended.
       */
      expire(reason: SessionEndReason): void {
        patchState(store, { status: 'anonymous', session: null, endReason: reason });
      },
    };
  }),
);

/** Instance type of the {@link SessionStore}. */
export type SessionStore = InstanceType<typeof SessionStore>;
