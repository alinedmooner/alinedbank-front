import { setupServer } from 'msw/node';
import { mockSession } from './mock-state';
import { SCENARIO_STORAGE_KEY } from './scenario';
import { sessionHandlers } from './session-handlers';

const server = setupServer(...sessionHandlers);

describe('session mock handlers', () => {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    mockSession.signOut();
    sessionStorage.removeItem(SCENARIO_STORAGE_KEY);
  });
  afterAll(() => server.close());

  it('reports no session until the customer signs in', async () => {
    const response = await fetch('http://localhost/api/v1/session');

    expect(response.status).toBe(401);
    expect(response.headers.get('Content-Type')).toBe('application/problem+json');
  });

  it('signs in through the mock endpoint and returns the demo customer', async () => {
    await fetch('http://localhost/__mock/sign-in', { method: 'POST' });
    const response = await fetch('http://localhost/api/v1/session');
    const body = (await response.json()) as { customer: { displayName: string; market: string } };

    expect(response.status).toBe(200);
    expect(body.customer).toMatchObject({ displayName: 'Ana', market: 'ES' });
  });

  it('shortens the idle timeout in the short-session scenario', async () => {
    sessionStorage.setItem(SCENARIO_STORAGE_KEY, 'short-session');
    await fetch('http://localhost/__mock/sign-in', { method: 'POST' });
    const body = (await (await fetch('http://localhost/api/v1/session')).json()) as {
      idleTimeoutSeconds: number;
    };

    expect(body.idleTimeoutSeconds).toBe(75);
  });

  it('signs out on POST /logout', async () => {
    await fetch('http://localhost/__mock/sign-in', { method: 'POST' });
    const logout = await fetch('http://localhost/logout', { method: 'POST' });
    const session = await fetch('http://localhost/api/v1/session');

    expect(logout.status).toBe(204);
    expect(session.status).toBe(401);
  });
});
