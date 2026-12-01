import { HttpResponse, http } from 'msw';
import { DEMO_SESSION } from './fixtures';
import { mockSession } from './mock-state';
import { problemResponse } from './problem';
import { currentScenario } from './scenario';

/** Idle timeout of the `short-session` scenario: the warning appears after 15 seconds. */
const SHORT_SESSION_SECONDS = 75;

/**
 * Mock handlers for the session: `GET /api/v1/session` from the contract, plus the BFF's
 * `POST /logout` and a mock-only `POST /__mock/sign-in` that stands in for the identity
 * provider round trip.
 */
export const sessionHandlers = [
  http.get('*/api/v1/session', () => {
    if (!mockSession.isSignedIn()) {
      return problemResponse({
        status: 401,
        code: 'unauthenticated',
        title: 'Sign in to continue.',
      });
    }
    return HttpResponse.json(
      currentScenario() === 'short-session'
        ? { ...DEMO_SESSION, idleTimeoutSeconds: SHORT_SESSION_SECONDS }
        : DEMO_SESSION,
    );
  }),
  http.post('*/__mock/sign-in', () => {
    mockSession.signIn();
    return new HttpResponse(null, { status: 204 });
  }),
  http.post('*/logout', () => {
    mockSession.signOut();
    return new HttpResponse(null, { status: 204 });
  }),
];
