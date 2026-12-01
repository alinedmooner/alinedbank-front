import { setupServer } from 'msw/node';
import { mockSession } from './mock-state';
import { sessionHandlers } from './session-handlers';

const server = setupServer(...sessionHandlers);

describe('session mock handlers', () => {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
  afterEach(() => {
    server.resetHandlers();
    mockSession.signOut();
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

  it('signs out on POST /logout', async () => {
    await fetch('http://localhost/__mock/sign-in', { method: 'POST' });
    const logout = await fetch('http://localhost/logout', { method: 'POST' });
    const session = await fetch('http://localhost/api/v1/session');

    expect(logout.status).toBe(204);
    expect(session.status).toBe(401);
  });
});
