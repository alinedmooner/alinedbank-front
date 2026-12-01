import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { SessionStatus } from '@ab/shared/auth';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type { AccountList } from './account';
import { AccountsApi } from './accounts-api';
import { AccountsStore } from './accounts-store';

const LIST: AccountList = {
  accounts: [
    {
      id: 'acc_1',
      type: 'current',
      name: 'Everyday',
      currency: 'EUR',
      identifier: {
        kind: 'iban',
        value: 'ES9121000418450200051332',
        display: 'ES91 2100 0418 4502 0005 1332',
      },
      status: 'active',
      ledgerBalance: { amountMinor: 100, currency: 'EUR' },
      availableBalance: { amountMinor: 100, currency: 'EUR' },
    },
  ],
  totals: [],
};

function setup(list: () => Promise<AccountList> = () => Promise.resolve(LIST)) {
  const api = { list: vi.fn<() => Promise<AccountList>>(list) };
  const status = signal<SessionStatus>('authenticated');
  TestBed.configureTestingModule({
    providers: [
      { provide: AccountsApi, useValue: api },
      { provide: SessionStore, useValue: { status } },
    ],
  });
  return { store: TestBed.inject(AccountsStore), api, status };
}

describe('AccountsStore', () => {
  it('loads the accounts once and serves them from memory afterwards', async () => {
    const { store, api } = setup();

    expect(store.status()).toBe('idle');
    await store.load();
    await store.load();

    expect(store.status()).toBe('loaded');
    expect(store.accounts()).toHaveLength(1);
    expect(api.list).toHaveBeenCalledOnce();
  });

  it('reloads when forced', async () => {
    const { store, api } = setup();

    await store.load();
    await store.load({ force: true });

    expect(api.list).toHaveBeenCalledTimes(2);
  });

  it('finds an account by id', async () => {
    const { store } = setup();
    await store.load();

    expect(store.findAccount('acc_1')?.name).toBe('Everyday');
    expect(store.findAccount('acc_x')).toBeUndefined();
  });

  it('keeps the error so the page can explain it', async () => {
    const failure = new ApiError('network', 0);
    const { store } = setup(() => Promise.reject(failure));

    await store.load();

    expect(store.status()).toBe('error');
    expect(store.error()).toBe(failure);
    expect(store.accounts()).toEqual([]);
  });

  it('forgets everything when the session ends', async () => {
    const { store, status } = setup();
    await store.load();

    status.set('anonymous');
    TestBed.tick();

    expect(store.status()).toBe('idle');
    expect(store.accounts()).toEqual([]);
  });
});
