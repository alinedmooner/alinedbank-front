import { HttpResponse, http } from 'msw';
import type { ApiComponents } from '@ab/shared/data-access';
import { DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT } from './accounts-fixtures';
import { mockSession } from './mock-state';
import { problemResponse } from './problem';
import { currentScenario } from './scenario';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** The code the mock accepts for strong customer authentication. */
export const DEMO_OTP = '123456';

/** Time from submission to settlement on external rails, in milliseconds. */
const SETTLEMENT_MS = 2000;

/** Wrong codes allowed before a payment is cancelled. */
const MAX_ATTEMPTS = 3;

/** Account holders known to the simulated verification-of-payee scheme, by IBAN. */
const HOLDERS: Readonly<Record<string, string>> = {
  ES1200810200250001234567: 'Lucía Martín Ruiz',
  ES2721004625110200345678: 'Inmobiliaria Sol SL',
  ES8101821234560201567890: 'Carlos Pérez García',
  ES8014650100911700012345: 'Marta Díaz',
  ES6000491500051234567892: 'Nuria Gómez',
  ES9121000418450200051332: 'Ana López',
  ES1021000418410200077721: 'Ana López',
};

/** IBANs of AlinedBank accounts: transfers to them are internal. */
const INTERNAL = new Set(
  [...DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT].map((account) => account.identifier.value),
);

/** A payment as the mock keeps it. */
interface StoredPayment {
  /** The payment as returned by the API. */
  payment: Schemas['Payment'];
  /** Idempotency key of its creation. */
  key: string;
  /** Request body the key was used with. */
  body: string;
  /** When it was submitted to the rail, epoch milliseconds. */
  submittedAt: number | null;
}

/** Mock state of beneficiaries and payments, per tab. */
interface PaymentsState {
  /** Saved beneficiaries. */
  beneficiaries: Schemas['Beneficiary'][];
  /** Payments by id. */
  payments: Record<string, StoredPayment>;
}

/** Session storage key of the payments mock state. */
const STATE_KEY = 'ab.mock.payments';

/** The demo customer's beneficiaries. */
const DEMO_BENEFICIARIES: Schemas['Beneficiary'][] = [
  {
    id: 'ben_lucia',
    name: 'Lucía Martín',
    identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
    verifiedName: 'Lucía Martín Ruiz',
  },
  {
    id: 'ben_sol',
    name: 'Inmobiliaria Sol',
    identifier: { kind: 'IBAN', value: 'ES2721004625110200345678' },
    verifiedName: 'Inmobiliaria Sol SL',
  },
];

/** In-memory fallback when there is no session storage. */
let fallback: PaymentsState | null = null;

/**
 * Reads the payments mock state, seeding the demo beneficiaries.
 *
 * @returns The state.
 */
function read(): PaymentsState {
  const raw = typeof sessionStorage === 'undefined' ? null : sessionStorage.getItem(STATE_KEY);
  if (raw) {
    return JSON.parse(raw) as PaymentsState;
  }
  return (
    fallback ?? {
      beneficiaries:
        mockSession.customer()?.kind === 'new' ? [] : structuredClone(DEMO_BENEFICIARIES),
      payments: {},
    }
  );
}

/**
 * Stores the payments mock state.
 *
 * @param state - State to store.
 */
function write(state: PaymentsState): void {
  fallback = state;
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.setItem(STATE_KEY, JSON.stringify(state));
  }
}

/**
 * Normalizes a name for comparison: lower case, no accents, punctuation or company suffixes.
 *
 * @param name - Name.
 * @returns The comparable words.
 */
function words(name: string): string[] {
  return name
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replaceAll(/\p{M}/gu, '')
    .replaceAll(/[^a-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter((word) => word && !['sl', 'sa', 'slu'].includes(word));
}

/**
 * Compares a typed name with the holder, as a verification-of-payee scheme would.
 *
 * @param holder - Account holder.
 * @param name - Name typed by the payer.
 * @returns `MATCH`, `CLOSE_MATCH` when every typed word is in the holder's name, or `NO_MATCH`.
 */
function compareNames(holder: string, name: string): Schemas['PayeeVerification']['result'] {
  const holderWords = words(holder);
  const typedWords = words(name);
  if (holderWords.join(' ') === typedWords.join(' ') && name.trim() === holder) {
    return 'MATCH';
  }
  if (typedWords.length > 0 && typedWords.every((word) => holderWords.includes(word))) {
    return holderWords.join(' ') === typedWords.join(' ') && holder.endsWith(' SL')
      ? 'MATCH'
      : 'CLOSE_MATCH';
  }
  return 'NO_MATCH';
}

/**
 * Cancels a payment whose confirmation expired (releasing its hold) and advances a submitted
 * payment when its settlement time has come. Scenario `payment-rejected` makes the payee's bank
 * reject it.
 *
 * @param stored - Payment to advance.
 */
function settle(stored: StoredPayment): void {
  const expiresAt = stored.payment.authorisation?.expiresAt;
  if (
    stored.payment.status === 'PENDING_AUTHORISATION' &&
    expiresAt &&
    Date.now() > Date.parse(expiresAt)
  ) {
    stored.payment.status = 'CANCELLED';
    stored.payment.authorisation = null;
    stored.payment.rejectionReason = 'The confirmation expired. The payment was cancelled.';
    return;
  }
  if (
    stored.payment.status === 'SUBMITTED' &&
    stored.submittedAt !== null &&
    Date.now() - stored.submittedAt >= SETTLEMENT_MS
  ) {
    if (currentScenario() === 'payment-rejected') {
      stored.payment.status = 'REJECTED';
      stored.payment.rejectionReason =
        "The payee's bank rejected the transfer: the account is closed.";
    } else {
      stored.payment.status = 'SETTLED';
      stored.payment.settledAt = new Date(Date.now()).toISOString();
    }
  }
}

/**
 * Response for requests without a session.
 *
 * @returns A 401 problem response.
 */
function unauthenticated(): Response {
  return problemResponse({ status: 401, code: 'unauthenticated', title: 'Sign in to continue.' });
}

/**
 * Mock handlers of beneficiaries, verification of payee and payments. The demo code for strong
 * customer authentication is {@link DEMO_OTP}; passkey assertions are always accepted.
 */
export const paymentsHandlers = [
  http.get('*/api/v1/beneficiaries', () => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const state = read();
    write(state);
    return HttpResponse.json({
      items: state.beneficiaries.toSorted((a, b) => a.name.localeCompare(b.name)),
    });
  }),
  http.post('*/api/v1/beneficiaries', async ({ request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const input = (await request.json()) as Schemas['BeneficiaryInput'];
    const state = read();
    if (state.beneficiaries.some((item) => item.identifier.value === input.identifier.value)) {
      return problemResponse({
        status: 409,
        code: 'beneficiary_exists',
        title: 'You already saved this account.',
      });
    }
    const created: Schemas['Beneficiary'] = {
      id: `ben_${crypto.randomUUID().slice(0, 8)}`,
      name: input.name,
      identifier: input.identifier,
      verifiedName: HOLDERS[input.identifier.value] ?? null,
    };
    state.beneficiaries.push(created);
    write(state);
    return HttpResponse.json(created, { status: 201 });
  }),
  http.delete('*/api/v1/beneficiaries/:beneficiaryId', ({ params }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const state = read();
    const before = state.beneficiaries.length;
    state.beneficiaries = state.beneficiaries.filter((item) => item.id !== params['beneficiaryId']);
    write(state);
    return before === state.beneficiaries.length
      ? problemResponse({
          status: 404,
          code: 'beneficiary_not_found',
          title: 'Beneficiary not found.',
        })
      : new HttpResponse(null, { status: 204 });
  }),
  http.post('*/api/v1/payee-verifications', async ({ request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const input = (await request.json()) as Schemas['PayeeVerificationInput'];
    const holder = input.identifier.kind === 'IBAN' ? HOLDERS[input.identifier.value] : undefined;
    if (!holder) {
      return HttpResponse.json({ result: 'NOT_POSSIBLE', matchedName: null });
    }
    const result = compareNames(holder, input.name);
    return HttpResponse.json({ result, matchedName: result === 'CLOSE_MATCH' ? holder : null });
  }),
  http.post('*/api/v1/payments', async ({ request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const key = request.headers.get('Idempotency-Key');
    if (!key) {
      return problemResponse({
        status: 400,
        code: 'idempotency_key_required',
        title: 'Missing Idempotency-Key header.',
      });
    }
    const body = await request.text();
    const state = read();
    const previous = Object.values(state.payments).find((stored) => stored.key === key);
    if (previous) {
      return previous.body === body
        ? HttpResponse.json(previous.payment, { status: 201 })
        : problemResponse({
            status: 409,
            code: 'idempotency_key_reused',
            title: 'This request was already made with different data.',
          });
    }
    const input = JSON.parse(body) as Schemas['PaymentInput'];
    const account = [...DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT].find(
      (item) => item.id === input.debtorAccountId,
    );
    if (!account) {
      return problemResponse({
        status: 422,
        code: 'account_not_found',
        title: 'Choose one of your accounts.',
      });
    }
    if (input.amount.amountMinor <= 0) {
      return problemResponse({
        status: 422,
        code: 'validation_failed',
        title: 'Check the highlighted fields.',
        errors: [
          { field: 'amount', code: 'not_positive', message: 'Enter an amount greater than zero.' },
        ],
      });
    }
    if (input.amount.amountMinor > account.balances.available.amountMinor) {
      return problemResponse({
        status: 422,
        code: 'insufficient_funds',
        title: 'Not enough money in this account.',
        errors: [
          {
            field: 'amount',
            code: 'insufficient_funds',
            message: 'This is more than your available balance.',
          },
        ],
      });
    }
    const internal = INTERNAL.has(input.creditor.identifier.value);
    const id = `pay_${crypto.randomUUID().slice(0, 8)}`;
    const payment: Schemas['Payment'] = {
      id,
      status: 'PENDING_AUTHORISATION',
      debtorAccountId: input.debtorAccountId,
      creditor: input.creditor,
      amount: input.amount,
      fee: { amountMinor: 0, currency: input.amount.currency },
      rail: internal ? 'internal' : input.rail,
      internal,
      remittanceInformation: input.remittanceInformation ?? null,
      endToEndId: `E2E${Date.now()}`,
      authorisation: {
        id: `auth_${id}`,
        methods: ['OTP', 'PASSKEY'],
        amount: input.amount,
        payeeName: input.creditor.name,
        otpDestination: '•••• 4321',
        passkeyChallenge: btoa(`${id}:${input.amount.amountMinor}:${input.creditor.name}`),
        attemptsLeft: MAX_ATTEMPTS,
        expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      },
      rejectionReason: null,
      createdAt: new Date(Date.now()).toISOString(),
      settledAt: null,
    };
    state.payments[id] = { payment, key, body, submittedAt: null };
    write(state);
    return HttpResponse.json(payment, { status: 201 });
  }),
  http.get('*/api/v1/payments/:paymentId', ({ params }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const state = read();
    const stored = state.payments[String(params['paymentId'])];
    if (!stored) {
      return problemResponse({
        status: 404,
        code: 'payment_not_found',
        title: 'Payment not found.',
      });
    }
    settle(stored);
    write(state);
    return HttpResponse.json(stored.payment);
  }),
  http.post('*/api/v1/payments/:paymentId/authorisation', async ({ params, request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const state = read();
    const stored = state.payments[String(params['paymentId'])];
    const authorisation = stored?.payment.authorisation;
    if (!stored || !authorisation) {
      return problemResponse({
        status: 409,
        code: 'not_awaiting_authorisation',
        title: 'This payment is not waiting for confirmation.',
      });
    }
    const input = (await request.json()) as Schemas['AuthorisationInput'];
    const accepted =
      input.method === 'PASSKEY' ? Boolean(input.passkeyAssertion) : input.otp === DEMO_OTP;
    if (!accepted) {
      authorisation.attemptsLeft = (authorisation.attemptsLeft ?? MAX_ATTEMPTS) - 1;
      if (authorisation.attemptsLeft <= 0) {
        stored.payment.status = 'CANCELLED';
        stored.payment.authorisation = null;
        stored.payment.rejectionReason = 'Too many wrong codes. The payment was cancelled.';
        write(state);
        return problemResponse({
          status: 409,
          code: 'authorisation_failed',
          title: 'Too many wrong codes. The payment was cancelled.',
        });
      }
      write(state);
      return problemResponse({
        status: 422,
        code: 'invalid_code',
        title: 'That code is not right.',
        errors: [
          {
            field: 'otp',
            code: 'invalid_code',
            message: `That code is not right. ${authorisation.attemptsLeft} attempts left.`,
          },
        ],
      });
    }
    stored.payment.authorisation = null;
    if (stored.payment.internal) {
      stored.payment.status = 'SETTLED';
      stored.payment.settledAt = new Date(Date.now()).toISOString();
    } else {
      stored.payment.status = 'SUBMITTED';
      stored.submittedAt = Date.now();
    }
    write(state);
    return HttpResponse.json(stored.payment);
  }),
];

/** How the mock's payments change one account. */
export interface AccountEffect {
  /** Cents subtracted from the ledger balance (settled out minus settled in). */
  readonly ledgerDelta: number;
  /** Cents subtracted from the available balance (ledger delta plus holds). */
  readonly availableDelta: number;
  /** Movements to show for the account, newest first. */
  readonly transactions: Schemas['Transaction'][];
}

/** Payment statuses that keep funds on hold. */
const HELD: ReadonlySet<Schemas['PaymentStatus']> = new Set(['PENDING_AUTHORISATION', 'SUBMITTED']);

/**
 * Effect of the mock's payments on an account: holds while in progress, debits once settled,
 * and credits on the receiving account of internal transfers.
 *
 * @param account - Account to compute the effect for.
 * @returns Balance changes and the movements to show.
 */
export function paymentEffect(account: Schemas['Account']): AccountEffect {
  const state = read();
  let ledgerDelta = 0;
  let held = 0;
  const transactions: Schemas['Transaction'][] = [];
  for (const stored of Object.values(state.payments).toReversed()) {
    settle(stored);
    const { payment } = stored;
    const amount = payment.amount.amountMinor;
    if (payment.debtorAccountId === account.id) {
      if (payment.status === 'SETTLED') {
        ledgerDelta += amount;
      } else if (HELD.has(payment.status)) {
        held += amount;
      }
      if (payment.status === 'SETTLED' || payment.status === 'SUBMITTED') {
        transactions.push({
          id: `txn_${payment.id}`,
          status: payment.status === 'SETTLED' ? 'BOOKED' : 'PENDING',
          direction: 'DEBIT',
          amount: payment.amount,
          description: 'Transfer',
          counterparty: { name: payment.creditor.name },
          createdAt: payment.createdAt,
          bookedAt: payment.settledAt ?? null,
          reference: payment.remittanceInformation ?? null,
          category: 'transfers',
        });
      }
    }
    if (
      payment.status === 'SETTLED' &&
      payment.creditor.identifier.value === account.identifier.value
    ) {
      ledgerDelta -= amount;
      transactions.push({
        id: `txn_${payment.id}_in`,
        status: 'BOOKED',
        direction: 'CREDIT',
        amount: payment.amount,
        description: 'Transfer',
        counterparty: { name: 'Ana López' },
        createdAt: payment.createdAt,
        bookedAt: payment.settledAt ?? null,
        reference: payment.remittanceInformation ?? null,
        category: 'transfers',
      });
    }
  }
  write(state);
  return { ledgerDelta, availableDelta: ledgerDelta + held, transactions };
}

/** Clears the payments mock state (sign-out, tests). */
export function resetMockPayments(): void {
  fallback = null;
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(STATE_KEY);
  }
}
