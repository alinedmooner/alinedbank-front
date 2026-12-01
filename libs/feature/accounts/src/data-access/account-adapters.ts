import type { ApiComponents } from '@ab/shared/data-access';
import { formatClabe, formatIban } from '@ab/shared/util';
import type {
  AccountDetail,
  AccountIdentifier,
  AccountList,
  AccountSummary,
  Transaction,
  TransactionPage,
} from './account';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/**
 * Maps an API account identifier, adding its display form.
 *
 * @param dto - Identifier from the API.
 * @returns The identifier model.
 */
function toIdentifier(dto: Schemas['AccountIdentifier']): AccountIdentifier {
  return dto.kind === 'IBAN'
    ? { kind: 'iban', value: dto.value, display: formatIban(dto.value) }
    : { kind: 'clabe', value: dto.value, display: formatClabe(dto.value) };
}

/**
 * Maps an API account summary.
 *
 * @param dto - Account from `GET /accounts`.
 * @returns The account model.
 */
function toAccountSummary(dto: Schemas['AccountSummary']): AccountSummary {
  return {
    id: dto.id,
    type: dto.type === 'CURRENT' ? 'current' : 'savings',
    name: dto.name,
    currency: dto.currency,
    identifier: toIdentifier(dto.identifier),
    status: dto.status === 'ACTIVE' ? 'active' : dto.status === 'BLOCKED' ? 'blocked' : 'closed',
    ledgerBalance: dto.balances.ledger,
    availableBalance: dto.balances.available,
  };
}

/**
 * Maps the account list and its totals.
 *
 * @param dto - Body of `GET /accounts`.
 * @returns Accounts and per-currency totals.
 * @pattern Adapter from the wire format to the feature model.
 */
export function toAccountList(dto: Schemas['AccountList']): AccountList {
  return {
    accounts: dto.items.map(toAccountSummary),
    totals: dto.totals.map((total) => ({
      currency: total.currency,
      ledger: total.ledger,
      available: total.available,
    })),
  };
}

/**
 * Maps an account with its product details.
 *
 * @param dto - Body of `GET /accounts/{id}`.
 * @returns The account detail model.
 */
export function toAccountDetail(dto: Schemas['Account']): AccountDetail {
  return {
    ...toAccountSummary(dto),
    productName: dto.productName,
    openedOn: dto.openedOn,
    overdraftLimit: dto.overdraftLimit ?? null,
  };
}

/**
 * Maps a transaction, deriving the signed amount used for display. Negating an integer number
 * of minor units is exact; no other arithmetic is done on money.
 *
 * @param dto - Transaction from the API.
 * @returns The transaction model.
 */
export function toTransaction(dto: Schemas['Transaction']): Transaction {
  const debit = dto.direction === 'DEBIT';
  return {
    id: dto.id,
    status: dto.status === 'PENDING' ? 'pending' : dto.status === 'BOOKED' ? 'booked' : 'reversed',
    direction: debit ? 'debit' : 'credit',
    amount: dto.amount,
    signedAmount: debit ? { ...dto.amount, amountMinor: -dto.amount.amountMinor } : dto.amount,
    description: dto.description,
    counterpartyName: dto.counterparty?.name ?? null,
    createdAt: dto.createdAt,
    bookedAt: dto.bookedAt ?? null,
    valueDate: dto.valueDate ?? null,
    reference: dto.reference ?? null,
    category: dto.category ?? null,
    balanceAfter: dto.balanceAfter ?? null,
  };
}

/**
 * Maps a page of transactions.
 *
 * @param dto - Body of `GET /accounts/{id}/transactions`.
 * @returns The page model.
 */
export function toTransactionPage(dto: Schemas['TransactionPage']): TransactionPage {
  return {
    items: dto.items.map(toTransaction),
    nextCursor: dto.page.nextCursor ?? null,
    hasMore: dto.page.hasMore,
  };
}
