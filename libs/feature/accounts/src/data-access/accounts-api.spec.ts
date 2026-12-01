import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError, provideApi } from '@ab/shared/data-access';
import { AccountsApi } from './accounts-api';

const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });
const ACCOUNT = {
  id: 'acc_1',
  type: 'CURRENT',
  name: 'Everyday',
  currency: 'EUR',
  identifier: { kind: 'IBAN', value: 'ES9121000418450200051332' },
  status: 'ACTIVE',
  balances: { ledger: EUR(100), available: EUR(100) },
};

function setup() {
  TestBed.configureTestingModule({ providers: [provideApi(), provideHttpClientTesting()] });
  return { api: TestBed.inject(AccountsApi), backend: TestBed.inject(HttpTestingController) };
}

describe('AccountsApi', () => {
  it('lists accounts and totals', async () => {
    const { api, backend } = setup();

    const result = api.list();
    backend.expectOne('/api/v1/accounts').flush({ items: [ACCOUNT], totals: [] });

    expect((await result).accounts[0]?.name).toBe('Everyday');
  });

  it('reads one account, escaping its id', async () => {
    const { api, backend } = setup();

    const result = api.get('acc/1');
    backend
      .expectOne('/api/v1/accounts/acc%2F1')
      .flush({ ...ACCOUNT, productName: 'Current account', openedOn: '2024-03-01' });

    expect((await result).productName).toBe('Current account');
  });

  it('sends only the transaction filters that are set', async () => {
    const { api, backend } = setup();

    const result = api.transactions('acc_1', {
      cursor: 'c2',
      limit: 20,
      from: '2026-11-01',
      to: '',
      direction: 'debit',
      q: '  mercadona ',
    });
    const request = backend.expectOne(
      (candidate) => candidate.url === '/api/v1/accounts/acc_1/transactions',
    );
    request.flush({ items: [], page: { nextCursor: null, hasMore: false } });
    await result;

    expect(request.request.params.keys().toSorted()).toEqual([
      'cursor',
      'direction',
      'from',
      'limit',
      'q',
    ]);
    expect(request.request.params.get('direction')).toBe('DEBIT');
    expect(request.request.params.get('q')).toBe('mercadona');
  });

  it('rejects with ApiError when the account does not exist', async () => {
    const { api, backend } = setup();

    const result = api.get('acc_x').catch((error: unknown) => error);
    backend
      .expectOne('/api/v1/accounts/acc_x')
      .flush(
        { title: 'Account not found.', status: 404, code: 'account_not_found' },
        { status: 404, statusText: 'Not Found' },
      );

    expect(await result).toBeInstanceOf(ApiError);
  });
});
