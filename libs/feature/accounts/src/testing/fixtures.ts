import type { AccountDetail, AccountSummary } from '../data-access/account';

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
