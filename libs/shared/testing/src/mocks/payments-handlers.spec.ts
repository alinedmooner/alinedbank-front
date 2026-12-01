import { setupServer } from 'msw/node';
import { mockSession } from './mock-state';
import { paymentsHandlers, resetMockPayments } from './payments-handlers';
import { SCENARIO_STORAGE_KEY } from './scenario';

const server = setupServer(...paymentsHandlers);
const API = 'http://localhost/api/v1';
const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });
const send = (path: string, body: unknown, key?: string) =>
  fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify(body),
  });
const ORDER = {
  debtorAccountId: 'acc_everyday',
  creditor: {
    name: 'Lucía Martín',
    identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
  },
  amount: EUR(2500),
  rail: 'sepa-instant',
};

interface PaymentBody {
  id: string;
  status: string;
  internal: boolean;
  authorisation: { attemptsLeft: number } | null;
  rejectionReason: string | null;
}

describe('payments mock handlers', () => {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    mockSession.signIn();
  });
  afterEach(() => {
    vi.useRealTimers();
    mockSession.signOut();
    resetMockPayments();
    sessionStorage.removeItem(SCENARIO_STORAGE_KEY);
  });
  afterAll(() => server.close());

  it('lists the demo beneficiaries and saves new ones', async () => {
    const list = (await (await fetch(`${API}/beneficiaries`)).json()) as {
      items: { name: string }[];
    };
    const created = await send('/beneficiaries', {
      name: 'Carlos Pérez',
      identifier: { kind: 'IBAN', value: 'ES8101821234560201567890' },
    });

    expect(list.items.map((item) => item.name)).toEqual(['Inmobiliaria Sol', 'Lucía Martín']);
    expect(created.status).toBe(201);
  });

  it.each([
    ['Lucía Martín Ruiz', 'MATCH', null],
    ['lucia martin', 'CLOSE_MATCH', 'Lucía Martín Ruiz'],
    ['Pedro Sánchez', 'NO_MATCH', null],
  ])('verifies the payee name %s', async (name, result, matchedName) => {
    const response = await send('/payee-verifications', {
      identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
      name,
    });

    expect(await response.json()).toEqual({ result, matchedName });
  });

  it('cannot verify accounts it does not know', async () => {
    const response = await send('/payee-verifications', {
      identifier: { kind: 'IBAN', value: 'DE89370400440532013000' },
      name: 'Max Mustermann',
    });

    expect(((await response.json()) as { result: string }).result).toBe('NOT_POSSIBLE');
  });

  it('requires an idempotency key and replays the first answer for the same key', async () => {
    expect((await send('/payments', ORDER)).status).toBe(400);

    const first = (await (await send('/payments', ORDER, 'k1')).json()) as PaymentBody;
    const again = (await (await send('/payments', ORDER, 'k1')).json()) as PaymentBody;
    const conflict = await send('/payments', { ...ORDER, amount: EUR(9999) }, 'k1');

    expect(first.status).toBe('PENDING_AUTHORISATION');
    expect(again.id).toBe(first.id);
    expect(conflict.status).toBe(409);
  });

  it('rejects amounts above the available balance', async () => {
    const response = await send('/payments', { ...ORDER, amount: EUR(500_000_00) }, 'k2');

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ code: 'insufficient_funds' });
  });

  it('authorises with the demo code 123456, then settles', async () => {
    const created = (await (await send('/payments', ORDER, 'k3')).json()) as PaymentBody;
    const wrong = await send(
      `/payments/${created.id}/authorisation`,
      { method: 'OTP', otp: '000000' },
      'a1',
    );
    const right = (await (
      await send(`/payments/${created.id}/authorisation`, { method: 'OTP', otp: '123456' }, 'a2')
    ).json()) as PaymentBody;

    expect(wrong.status).toBe(422);
    expect(await wrong.json()).toMatchObject({ code: 'invalid_code' });
    expect(right.status).toBe('SUBMITTED');

    vi.setSystemTime(Date.now() + 3000);
    const settled = (await (await fetch(`${API}/payments/${created.id}`)).json()) as PaymentBody;
    expect(settled.status).toBe('SETTLED');
  });

  it('cancels the payment after three wrong codes', async () => {
    const created = (await (await send('/payments', ORDER, 'k4')).json()) as PaymentBody;
    for (const key of ['b1', 'b2', 'b3']) {
      // Attempts are counted in order, so they must run one after another.
      // oxlint-disable-next-line no-await-in-loop
      await send(`/payments/${created.id}/authorisation`, { method: 'OTP', otp: '000000' }, key);
    }

    const payment = (await (await fetch(`${API}/payments/${created.id}`)).json()) as PaymentBody;
    expect(payment.status).toBe('CANCELLED');
  });

  it('cancels a payment whose confirmation expired', async () => {
    const created = (await (await send('/payments', ORDER, 'k7')).json()) as PaymentBody;
    vi.setSystemTime(Date.now() + 6 * 60_000);

    const payment = (await (await fetch(`${API}/payments/${created.id}`)).json()) as PaymentBody;
    expect(payment.status).toBe('CANCELLED');
  });

  it('settles transfers to another AlinedBank customer at once', async () => {
    const created = (await (
      await send(
        '/payments',
        {
          ...ORDER,
          creditor: {
            name: 'Nuria Gómez',
            identifier: { kind: 'IBAN', value: 'ES6000491500051234567892' },
          },
        },
        'k5',
      )
    ).json()) as PaymentBody;
    const done = (await (
      await send(`/payments/${created.id}/authorisation`, { method: 'OTP', otp: '123456' }, 'c1')
    ).json()) as PaymentBody;

    expect(created.internal).toBe(true);
    expect(done.status).toBe('SETTLED');
  });

  it('rejects at the rail in the payment-rejected scenario', async () => {
    sessionStorage.setItem(SCENARIO_STORAGE_KEY, 'payment-rejected');
    const created = (await (await send('/payments', ORDER, 'k6')).json()) as PaymentBody;
    await send(`/payments/${created.id}/authorisation`, { method: 'OTP', otp: '123456' }, 'd1');
    vi.setSystemTime(Date.now() + 3000);

    const payment = (await (await fetch(`${API}/payments/${created.id}`)).json()) as PaymentBody;
    expect(payment.status).toBe('REJECTED');
    expect(payment.rejectionReason).toBeTruthy();
  });
});
