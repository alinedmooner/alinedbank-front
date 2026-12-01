import type { ApiComponents } from '@ab/shared/data-access';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/**
 * Builds a euro amount.
 *
 * @param amountMinor - Cents.
 * @returns The money object.
 */
function eur(amountMinor: number): Schemas['Money'] {
  return { amountMinor, currency: 'EUR' };
}

/** The demo customer's accounts, with product details. */
export const DEMO_ACCOUNTS: readonly Schemas['Account'][] = [
  {
    id: 'acc_everyday',
    type: 'CURRENT',
    name: 'Everyday',
    currency: 'EUR',
    identifier: { kind: 'IBAN', value: 'ES9121000418450200051332' },
    status: 'ACTIVE',
    balances: { ledger: eur(245_075), available: eur(230_075) },
    productName: 'Current account',
    openedOn: '2024-03-01',
  },
  {
    id: 'acc_savings',
    type: 'SAVINGS',
    name: 'Rainy day',
    currency: 'EUR',
    identifier: { kind: 'IBAN', value: 'ES1021000418410200077721' },
    status: 'ACTIVE',
    balances: { ledger: eur(800_000), available: eur(800_000) },
    productName: 'Savings account',
    openedOn: '2024-06-15',
  },
];

/** The account opened for a customer who completes onboarding, still empty. */
export const NEW_CUSTOMER_ACCOUNT: Schemas['Account'] = {
  id: 'acc_new_current',
  type: 'CURRENT',
  name: 'Current account',
  currency: 'EUR',
  identifier: { kind: 'IBAN', value: 'ES6000491500051234567892' },
  status: 'ACTIVE',
  balances: { ledger: eur(0), available: eur(0) },
  productName: 'Current account',
  openedOn: '2026-12-01',
};

/** Totals of the new customer's account. */
export const NEW_CUSTOMER_TOTALS: readonly Schemas['CurrencyTotal'][] = [
  { currency: 'EUR', ledger: eur(0), available: eur(0) },
];

/** Totals of the demo accounts. */
export const DEMO_TOTALS: readonly Schemas['CurrencyTotal'][] = [
  { currency: 'EUR', ledger: eur(1_045_075), available: eur(1_030_075) },
];

/** A recurring movement used to generate the demo history. */
interface MovementPattern {
  /** Description shown in the list. */
  readonly description: string;
  /** Other party. */
  readonly counterparty: string;
  /** Cents moved. */
  readonly amountMinor: number;
  /** Money in or out. */
  readonly direction: Schemas['TransactionDirection'];
  /** Spending category. */
  readonly category: string;
}

/** Movements of the everyday account, repeated over the generated days. */
const PATTERNS: readonly MovementPattern[] = [
  {
    description: 'Nómina noviembre',
    counterparty: 'Alined Labs SL',
    amountMinor: 210_000,
    direction: 'CREDIT',
    category: 'income',
  },
  {
    description: 'Card payment',
    counterparty: 'Mercadona',
    amountMinor: 4_250,
    direction: 'DEBIT',
    category: 'groceries',
  },
  {
    description: 'Bizum',
    counterparty: 'Lucía Martín',
    amountMinor: 1_500,
    direction: 'CREDIT',
    category: 'transfers',
  },
  {
    description: 'Direct debit',
    counterparty: 'Iberdrola',
    amountMinor: 6_380,
    direction: 'DEBIT',
    category: 'utilities',
  },
  {
    description: 'Card payment',
    counterparty: 'Renfe',
    amountMinor: 2_890,
    direction: 'DEBIT',
    category: 'transport',
  },
  {
    description: 'Transfer',
    counterparty: 'Inmobiliaria Sol',
    amountMinor: 85_000,
    direction: 'DEBIT',
    category: 'housing',
  },
  {
    description: 'Card payment',
    counterparty: 'Café Central',
    amountMinor: 380,
    direction: 'DEBIT',
    category: 'eating-out',
  },
];

/** Number of booked movements generated for the everyday account. */
const BOOKED_COUNT = 48;

/**
 * Generates the everyday account's history: two pending card payments (the holds behind the
 * difference between ledger and available balance) and booked movements one per day backwards
 * from 30 November 2026, with the running balance.
 *
 * @returns Transactions, newest first.
 */
function everydayHistory(): Schemas['Transaction'][] {
  const pending: Schemas['Transaction'][] = [
    {
      id: 'txn_pending_1',
      status: 'PENDING',
      direction: 'DEBIT',
      amount: eur(12_000),
      description: 'Card payment',
      counterparty: { name: 'El Corte Inglés' },
      createdAt: '2026-12-01T10:12:00Z',
      bookedAt: null,
      category: 'shopping',
    },
    {
      id: 'txn_pending_2',
      status: 'PENDING',
      direction: 'DEBIT',
      amount: eur(3_000),
      description: 'Card payment',
      counterparty: { name: 'Repsol' },
      createdAt: '2026-12-01T08:47:00Z',
      bookedAt: null,
      category: 'transport',
    },
  ];
  const booked: Schemas['Transaction'][] = [];
  let balance = 245_075;
  for (let index = 0; index < BOOKED_COUNT; index++) {
    const pattern = PATTERNS[index % PATTERNS.length] as MovementPattern;
    const day = new Date(Date.UTC(2026, 10, 30 - index, 9 + (index % 8), 15));
    booked.push({
      id: `txn_${String(index + 1).padStart(3, '0')}`,
      status: 'BOOKED',
      direction: pattern.direction,
      amount: eur(pattern.amountMinor),
      description: pattern.description,
      counterparty: { name: pattern.counterparty },
      createdAt: day.toISOString(),
      bookedAt: day.toISOString(),
      valueDate: day.toISOString().slice(0, 10),
      reference:
        pattern.direction === 'DEBIT' && pattern.category === 'housing'
          ? 'Alquiler diciembre'
          : null,
      category: pattern.category,
      balanceAfter: eur(balance),
    });
    balance += pattern.direction === 'DEBIT' ? pattern.amountMinor : -pattern.amountMinor;
  }
  return [...pending, ...booked];
}

/** Transaction history by account id. */
export const DEMO_TRANSACTIONS: Readonly<Record<string, readonly Schemas['Transaction'][]>> = {
  acc_everyday: everydayHistory(),
  acc_savings: [
    {
      id: 'txn_s_1',
      status: 'BOOKED',
      direction: 'CREDIT',
      amount: eur(50_000),
      description: 'Transfer',
      counterparty: { name: 'Everyday' },
      createdAt: '2026-11-02T08:00:00Z',
      bookedAt: '2026-11-02T08:00:00Z',
      valueDate: '2026-11-02',
      reference: 'Ahorro mensual',
      category: 'savings',
      balanceAfter: eur(800_000),
    },
  ],
};
