import type { ApiComponents } from '@ab/shared/data-access';
import {
  toAccountDetail,
  toAccountList,
  toTransaction,
  toTransactionPage,
} from './account-adapters';

type Schemas = ApiComponents['schemas'];

const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });

const SUMMARY: Schemas['AccountSummary'] = {
  id: 'acc_1',
  type: 'CURRENT',
  name: 'Everyday',
  currency: 'EUR',
  identifier: { kind: 'IBAN', value: 'ES9121000418450200051332' },
  status: 'ACTIVE',
  balances: { ledger: EUR(245_075), available: EUR(230_075) },
};

describe('account adapters', () => {
  it('maps the account list with display identifiers and totals', () => {
    const list = toAccountList({
      items: [SUMMARY],
      totals: [{ currency: 'EUR', ledger: EUR(245_075), available: EUR(230_075) }],
    });

    expect(list.accounts).toEqual([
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
        ledgerBalance: EUR(245_075),
        availableBalance: EUR(230_075),
      },
    ]);
    expect(list.totals).toEqual([
      { currency: 'EUR', ledger: EUR(245_075), available: EUR(230_075) },
    ]);
  });

  it('formats CLABE identifiers for display', () => {
    const list = toAccountList({
      items: [
        { ...SUMMARY, currency: 'MXN', identifier: { kind: 'CLABE', value: '032180000118359719' } },
      ],
      totals: [],
    });

    expect(list.accounts[0]?.identifier.display).toBe('032 180 00011835971 9');
  });

  it('maps account details, with or without an overdraft', () => {
    expect(
      toAccountDetail({
        ...SUMMARY,
        productName: 'Current account',
        openedOn: '2024-03-01',
        overdraftLimit: EUR(50_000),
      }),
    ).toMatchObject({
      productName: 'Current account',
      openedOn: '2024-03-01',
      overdraftLimit: EUR(50_000),
    });
    expect(
      toAccountDetail({ ...SUMMARY, productName: 'Savings', openedOn: '2024-03-01' })
        .overdraftLimit,
    ).toBeNull();
  });

  it('gives debits a negative signed amount and keeps credits positive', () => {
    const base: Schemas['Transaction'] = {
      id: 'txn_1',
      status: 'BOOKED',
      direction: 'DEBIT',
      amount: EUR(4_250),
      description: 'Card payment',
      counterparty: { name: 'Mercadona' },
      createdAt: '2026-11-30T18:20:00Z',
      bookedAt: '2026-11-30T18:21:00Z',
      valueDate: '2026-11-30',
      reference: null,
      category: 'groceries',
      balanceAfter: EUR(245_075),
    };

    expect(toTransaction(base)).toEqual({
      id: 'txn_1',
      status: 'booked',
      direction: 'debit',
      amount: EUR(4_250),
      signedAmount: EUR(-4_250),
      description: 'Card payment',
      counterpartyName: 'Mercadona',
      createdAt: '2026-11-30T18:20:00Z',
      bookedAt: '2026-11-30T18:21:00Z',
      valueDate: '2026-11-30',
      reference: null,
      category: 'groceries',
      balanceAfter: EUR(245_075),
    });
    expect(toTransaction({ ...base, direction: 'CREDIT' }).signedAmount).toEqual(EUR(4_250));
  });

  it('fills absent optional transaction fields with null', () => {
    const transaction = toTransaction({
      id: 'txn_2',
      status: 'PENDING',
      direction: 'DEBIT',
      amount: EUR(999),
      description: 'Card payment',
      createdAt: '2026-12-01T09:00:00Z',
    });

    expect(transaction).toMatchObject({
      status: 'pending',
      counterpartyName: null,
      bookedAt: null,
      valueDate: null,
      reference: null,
      category: null,
      balanceAfter: null,
    });
  });

  it('maps a page of transactions', () => {
    const page = toTransactionPage({ items: [], page: { nextCursor: 'c2', hasMore: true } });

    expect(page).toEqual({ items: [], nextCursor: 'c2', hasMore: true });
  });
});
