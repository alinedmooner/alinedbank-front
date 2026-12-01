import { HttpResponse, http } from 'msw';
import { DEMO_SESSION } from './fixtures';
import { mockSession } from './mock-state';
import { problemResponse } from './problem';
import { settleOnboarding } from './onboarding-handlers';
import { currentScenario } from './scenario';

/** Idle timeout of the `short-session` scenario: the warning appears after 15 seconds. */
const SHORT_SESSION_SECONDS = 75;

/**
 * Mock handlers for the session: `GET /api/v1/session` from the contract, plus the BFF's
 * `POST /logout`, and mock-only `POST /__mock/sign-in` and `POST /__mock/register` that stand in
 * for the identity provider round trips (demo customer, and a newly registered one).
 */
export const sessionHandlers = [
  http.get('*/api/v1/session', () => {
    const customer = mockSession.customer();
    if (!customer) {
      return problemResponse({
        status: 401,
        code: 'unauthenticated',
        title: 'Sign in to continue.',
      });
    }
    settleOnboarding(customer);
    const session = {
      ...DEMO_SESSION,
      customer: {
        ...DEMO_SESSION.customer,
        ...(customer.kind === 'new' ? { id: 'cus_01JD5NEWCUSTOMER', displayName: 'Nuria' } : {}),
        status: customer.status,
      },
    };
    return HttpResponse.json(
      currentScenario() === 'short-session'
        ? { ...session, idleTimeoutSeconds: SHORT_SESSION_SECONDS }
        : session,
    );
  }),
  http.post('*/__mock/register', () => {
    mockSession.register();
    return new HttpResponse(null, { status: 204 });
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
