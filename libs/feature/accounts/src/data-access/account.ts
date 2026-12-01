import type { Money } from '@ab/shared/util';

/** Kind of account. */
export type AccountType = 'current' | 'savings';

/** Lifecycle state of an account; `blocked` accounts show balances but money cannot leave. */
export type AccountStatus = 'active' | 'blocked' | 'closed';

/** Domestic account number with its display form. */
export interface AccountIdentifier {
  /** IBAN (Spain) or CLABE (Mexico). */
  readonly kind: 'iban' | 'clabe';
  /** Wire format, e.g. `ES9121000418450200051332`. */
  readonly value: string;
  /** Grouped display format, e.g. `ES91 2100 0418 4502 0005 1332`. */
  readonly display: string;
}

/** An account as listed. */
export interface AccountSummary {
  /** Opaque identifier. */
  readonly id: string;
  /** Kind of account. */
  readonly type: AccountType;
  /** Nickname or product name. */
  readonly name: string;
  /** ISO 4217 currency of the account. */
  readonly currency: string;
  /** Account number. */
  readonly identifier: AccountIdentifier;
  /** Lifecycle state. */
  readonly status: AccountStatus;
  /** Sum of booked entries. */
  readonly ledgerBalance: Money;
  /** What can be spent now: ledger minus holds plus authorised overdraft. */
  readonly availableBalance: Money;
}

/** An account with its product details. */
export interface AccountDetail extends AccountSummary {
  /** Product the account belongs to. */
  readonly productName: string;
  /** Opening date, ISO 8601 (`YYYY-MM-DD`). */
  readonly openedOn: string;
  /** Authorised overdraft, or `null` when there is none. */
  readonly overdraftLimit: Money | null;
}

/** Balances of all accounts in one currency, as computed by the back-end. */
export interface CurrencyTotal {
  /** ISO 4217 currency. */
  readonly currency: string;
  /** Sum of ledger balances. */
  readonly ledger: Money;
  /** Sum of available balances. */
  readonly available: Money;
}

/** The customer's accounts and per-currency totals. */
export interface AccountList {
  /** Accounts, in the order the back-end returns them. */
  readonly accounts: readonly AccountSummary[];
  /** One total per currency held. */
  readonly totals: readonly CurrencyTotal[];
}

/** Lifecycle state of a transaction. */
export type TransactionStatus = 'pending' | 'booked' | 'reversed';

/** Money in (`credit`) or out (`debit`). */
export type TransactionDirection = 'credit' | 'debit';

/** One movement of an account. */
export interface Transaction {
  /** Opaque identifier. */
  readonly id: string;
  /** Lifecycle state. */
  readonly status: TransactionStatus;
  /** Money in or out. */
  readonly direction: TransactionDirection;
  /** Positive amount as sent by the API. */
  readonly amount: Money;
  /** Amount with its sign (negative for debits), for display. */
  readonly signedAmount: Money;
  /** Short description, e.g. "Card payment". */
  readonly description: string;
  /** Other party, when known. */
  readonly counterpartyName: string | null;
  /** When the transaction was created, ISO 8601. */
  readonly createdAt: string;
  /** When it was booked, or `null` while pending. */
  readonly bookedAt: string | null;
  /** Value date, ISO 8601 date. */
  readonly valueDate: string | null;
  /** Remittance information or merchant reference. */
  readonly reference: string | null;
  /** Spending category code. */
  readonly category: string | null;
  /** Ledger balance after this entry, absent while pending. */
  readonly balanceAfter: Money | null;
}

/** A page of transactions. */
export interface TransactionPage {
  /** Transactions on this page. */
  readonly items: readonly Transaction[];
  /** Cursor of the next page, or `null` on the last one. */
  readonly nextCursor: string | null;
  /** Whether more transactions exist. */
  readonly hasMore: boolean;
}

/** Filters and paging of a transaction request. */
export interface TransactionQuery {
  /** Cursor from a previous page. */
  readonly cursor?: string | null;
  /** Page size, 1 to 100. */
  readonly limit?: number;
  /** Earliest date, ISO 8601, inclusive. */
  readonly from?: string;
  /** Latest date, ISO 8601, inclusive. */
  readonly to?: string;
  /** Only money in or out. */
  readonly direction?: TransactionDirection | null;
  /** Free text. */
  readonly q?: string;
}
