import { HttpResponse, http } from 'msw';
import type { ApiComponents } from '@ab/shared/data-access';
import { DEMO_ACCOUNTS, DEMO_TRANSACTIONS, NEW_CUSTOMER_ACCOUNT } from './accounts-fixtures';
import { mockSession } from './mock-state';
import { paymentEffect } from './payments-handlers';
import { problemResponse } from './problem';
import { currentScenario } from './scenario';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** Default page size, as in the contract. */
const DEFAULT_LIMIT = 20;

/**
 * Response for requests without a session.
 *
 * @returns A 401 problem response.
 */
function unauthenticated(): Response {
  return problemResponse({ status: 401, code: 'unauthenticated', title: 'Sign in to continue.' });
}

/**
 * Response for an account that does not exist or is not the customer's.
 *
 * @returns A 404 problem response.
 */
function accountNotFound(): Response {
  return problemResponse({ status: 404, code: 'account_not_found', title: 'Account not found.' });
}

/**
 * Applies the contract's transaction filters.
 *
 * @param items - Transactions, newest first.
 * @param params - Query parameters of the request.
 * @returns Matching transactions.
 */
function filterTransactions(
  items: readonly Schemas['Transaction'][],
  params: URLSearchParams,
): Schemas['Transaction'][] {
  const from = params.get('from');
  const to = params.get('to');
  const direction = params.get('direction');
  const text = params.get('q')?.toLocaleLowerCase('es').normalize('NFD').replaceAll(/\p{M}/gu, '');
  return items.filter((item) => {
    const day = (item.bookedAt ?? item.createdAt).slice(0, 10);
    const haystack = [item.description, item.counterparty?.name, item.reference]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('es')
      .normalize('NFD')
      .replaceAll(/\p{M}/gu, '');
    return (
      (!from || day >= from) &&
      (!to || day <= to) &&
      (!direction || item.direction === direction) &&
      (!text || haystack.includes(text))
    );
  });
}

/**
 * Applies the mock's payments to an account's balances.
 *
 * @param account - Account as in the fixtures.
 * @returns The account with current balances.
 */
function withPayments(account: Schemas['Account']): Schemas['Account'] {
  const effect = paymentEffect(account);
  const { ledger, available } = account.balances;
  return {
    ...account,
    balances: {
      ledger: { ...ledger, amountMinor: ledger.amountMinor - effect.ledgerDelta },
      available: { ...available, amountMinor: available.amountMinor - effect.availableDelta },
    },
  };
}

/**
 * Sums the balances of accounts per currency, as the back-end would.
 *
 * @param accounts - Accounts with current balances.
 * @returns One total per currency.
 */
function totalsOf(accounts: readonly Schemas['Account'][]): Schemas['CurrencyTotal'][] {
  const totals = new Map<string, Schemas['CurrencyTotal']>();
  for (const account of accounts) {
    const total = totals.get(account.currency) ?? {
      currency: account.currency,
      ledger: { amountMinor: 0, currency: account.currency },
      available: { amountMinor: 0, currency: account.currency },
    };
    totals.set(account.currency, {
      currency: account.currency,
      ledger: {
        ...total.ledger,
        amountMinor: total.ledger.amountMinor + account.balances.ledger.amountMinor,
      },
      available: {
        ...total.available,
        amountMinor: total.available.amountMinor + account.balances.available.amountMinor,
      },
    });
  }
  return [...totals.values()];
}

/**
 * Strips the product details from an account, as `GET /accounts` returns summaries.
 *
 * @param account - Account with details.
 * @returns The summary.
 */
function summary(account: Schemas['Account']): Schemas['AccountSummary'] {
  const { productName: _product, openedOn: _opened, overdraftLimit: _overdraft, ...rest } = account;
  return rest;
}

/**
 * Mock handlers of the accounts endpoints, backed by the demo fixtures. Scenarios:
 * `accounts-error` (503 on the list) and `no-accounts` (empty list).
 */
export const accountsHandlers = [
  http.get('*/api/v1/accounts', () => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const scenario = currentScenario();
    if (scenario === 'accounts-error') {
      return problemResponse({
        status: 503,
        code: 'service_unavailable',
        title: 'We could not load your accounts.',
        detail: 'Try again in a few minutes.',
      });
    }
    const customer = mockSession.customer();
    if (customer?.kind === 'new' && customer.status !== 'ACTIVE') {
      return HttpResponse.json({ items: [], totals: [] });
    }
    if (customer?.kind !== 'new' && scenario === 'no-accounts') {
      return HttpResponse.json({ items: [], totals: [] });
    }
    const accounts = (customer?.kind === 'new' ? [NEW_CUSTOMER_ACCOUNT] : [...DEMO_ACCOUNTS]).map(
      withPayments,
    );
    return HttpResponse.json({ items: accounts.map(summary), totals: totalsOf(accounts) });
  }),
  http.get('*/api/v1/accounts/:accountId', ({ params }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const account = [...DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT].find(
      (candidate) => candidate.id === params['accountId'],
    );
    return account ? HttpResponse.json(withPayments(account)) : accountNotFound();
  }),
  http.get('*/api/v1/accounts/:accountId/transactions', ({ params, request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const account = [...DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT].find(
      (candidate) => candidate.id === params['accountId'],
    );
    if (!account) {
      return accountNotFound();
    }
    const history =
      account.id === NEW_CUSTOMER_ACCOUNT.id ? [] : (DEMO_TRANSACTIONS[account.id] ?? []);
    const moved = paymentEffect(account).transactions;
    const items = [
      ...moved.filter((item) => item.status === 'PENDING'),
      ...history.filter((item) => item.status === 'PENDING'),
      ...moved.filter((item) => item.status !== 'PENDING'),
      ...history.filter((item) => item.status !== 'PENDING'),
    ];
    const query = new URL(request.url).searchParams;
    const matching = filterTransactions(items, query);
    const limit = Math.min(Number(query.get('limit') ?? DEFAULT_LIMIT) || DEFAULT_LIMIT, 100);
    const cursor = query.get('cursor');
    const offset = cursor ? Number(atob(cursor)) : 0;
    const page = matching.slice(offset, offset + limit);
    const next = offset + limit;
    return HttpResponse.json({
      items: page,
      page: {
        nextCursor: next < matching.length ? btoa(String(next)) : null,
        hasMore: next < matching.length,
      },
    });
  }),
];
