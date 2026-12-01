import { setupServer } from 'msw/node';
import { accountsHandlers } from './accounts-handlers';
import { mockSession } from './mock-state';
import { SCENARIO_STORAGE_KEY } from './scenario';

const server = setupServer(...accountsHandlers);
const BASE = 'http://localhost/api/v1';

interface Page {
  items: { id: string; direction: string; description: string; status: string }[];
  page: { nextCursor: string | null; hasMore: boolean };
}

describe('accounts mock handlers', () => {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  beforeEach(() => mockSession.signIn());
  afterEach(() => {
    mockSession.signOut();
    sessionStorage.removeItem(SCENARIO_STORAGE_KEY);
  });
  afterAll(() => server.close());

  it('requires a session', async () => {
    mockSession.signOut();

    expect((await fetch(`${BASE}/accounts`)).status).toBe(401);
  });

  it('lists the demo accounts with totals', async () => {
    const body = (await (await fetch(`${BASE}/accounts`)).json()) as {
      items: { id: string }[];
      totals: { currency: string }[];
    };

    expect(body.items.length).toBeGreaterThanOrEqual(2);
    expect(body.totals.map((total) => total.currency)).toEqual(['EUR']);
  });

  it('answers 404 for an unknown account', async () => {
    expect((await fetch(`${BASE}/accounts/acc_unknown`)).status).toBe(404);
  });

  it('pages transactions with an opaque cursor, pending first', async () => {
    const first = (await (
      await fetch(`${BASE}/accounts/acc_everyday/transactions?limit=10`)
    ).json()) as Page;
    const second = (await (
      await fetch(
        `${BASE}/accounts/acc_everyday/transactions?limit=10&cursor=${first.page.nextCursor}`,
      )
    ).json()) as Page;

    expect(first.items).toHaveLength(10);
    expect(first.items[0]?.status).toBe('PENDING');
    expect(first.page.hasMore).toBe(true);
    expect(second.items[0]?.id).not.toBe(first.items[0]?.id);
  });

  it('filters by direction and text', async () => {
    const credits = (await (
      await fetch(`${BASE}/accounts/acc_everyday/transactions?direction=CREDIT&limit=100`)
    ).json()) as Page;
    const search = (await (
      await fetch(`${BASE}/accounts/acc_everyday/transactions?q=NOMINA&limit=100`)
    ).json()) as Page;

    expect(credits.items.every((item) => item.direction === 'CREDIT')).toBe(true);
    expect(search.items.length).toBeGreaterThan(0);
    expect(search.items.every((item) => /nómina/i.test(item.description))).toBe(true);
  });

  it('fails in the accounts-error scenario and is empty in no-accounts', async () => {
    sessionStorage.setItem(SCENARIO_STORAGE_KEY, 'accounts-error');
    expect((await fetch(`${BASE}/accounts`)).status).toBe(503);

    sessionStorage.setItem(SCENARIO_STORAGE_KEY, 'no-accounts');
    const empty = (await (await fetch(`${BASE}/accounts`)).json()) as { items: unknown[] };
    expect(empty.items).toEqual([]);
  });
});
