import { HttpResponse, http } from 'msw';
import type { ApiComponents } from '@ab/shared/data-access';
import {
  DEMO_ACCOUNTS,
  DEMO_TOTALS,
  DEMO_TRANSACTIONS,
  NEW_CUSTOMER_ACCOUNT,
  NEW_CUSTOMER_TOTALS,
} from './accounts-fixtures';
import { mockSession } from './mock-state';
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
    if (customer?.kind === 'new') {
      return HttpResponse.json(
        customer.status === 'ACTIVE'
          ? { items: [NEW_CUSTOMER_ACCOUNT], totals: NEW_CUSTOMER_TOTALS }
          : { items: [], totals: [] },
      );
    }
    if (scenario === 'no-accounts') {
      return HttpResponse.json({ items: [], totals: [] });
    }
    return HttpResponse.json({
      items: DEMO_ACCOUNTS.map(
        ({ productName: _product, openedOn: _opened, overdraftLimit: _overdraft, ...summary }) =>
          summary,
      ),
      totals: DEMO_TOTALS,
    });
  }),
  http.get('*/api/v1/accounts/:accountId', ({ params }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const account = [...DEMO_ACCOUNTS, NEW_CUSTOMER_ACCOUNT].find(
      (candidate) => candidate.id === params['accountId'],
    );
    return account ? HttpResponse.json(account) : accountNotFound();
  }),
  http.get('*/api/v1/accounts/:accountId/transactions', ({ params, request }) => {
    if (!mockSession.isSignedIn()) {
      return unauthenticated();
    }
    const items =
      params['accountId'] === NEW_CUSTOMER_ACCOUNT.id
        ? []
        : DEMO_TRANSACTIONS[String(params['accountId'])];
    if (!items) {
      return accountNotFound();
    }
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
