import type { AccountDetail, AccountSummary, Transaction } from '../data-access/account';

/** A current account as listed. */
export const EVERYDAY: AccountSummary = {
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
  ledgerBalance: { amountMinor: 245_075, currency: 'EUR' },
  availableBalance: { amountMinor: 230_075, currency: 'EUR' },
};

/** The same account with product details. */
export const EVERYDAY_DETAIL: AccountDetail = {
  ...EVERYDAY,
  productName: 'Current account',
  openedOn: '2024-03-01',
  overdraftLimit: null,
};

/**
 * Builds a transaction for tests.
 *
 * @param overrides - Fields to change.
 * @returns A booked card payment of 42,50 € unless overridden.
 */
export function transaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'txn_1',
    status: 'booked',
    direction: 'debit',
    amount: { amountMinor: 4_250, currency: 'EUR' },
    signedAmount: { amountMinor: -4_250, currency: 'EUR' },
    description: 'Card payment',
    counterpartyName: 'Mercadona',
    createdAt: '2026-11-30T18:20:00Z',
    bookedAt: '2026-11-30T18:21:00Z',
    valueDate: '2026-11-30',
    reference: null,
    category: 'groceries',
    balanceAfter: { amountMinor: 245_075, currency: 'EUR' },
    ...overrides,
  };
}
