import type { Transaction } from '../data-access/account';

/** Transactions shown under one heading: all pending ones, or the booked ones of one day. */
export interface TransactionGroup {
  /** `pending`, or the calendar day as `YYYY-MM-DD`. */
  readonly key: string;
  /** Whether this is the pending group. */
  readonly pending: boolean;
  /** Calendar day of a booked group, `null` for the pending group. */
  readonly date: string | null;
  /** Transactions, in the order received. */
  readonly items: readonly Transaction[];
}

/**
 * Groups a page of transactions for display: pending ones first, then booked ones by calendar
 * day in the given time zone. The API's order (newest first) is kept inside each group.
 *
 * @param transactions - Transactions as returned by the API.
 * @param timeZone - IANA time zone whose calendar days are used, normally the browser's.
 * @returns The groups, pending first.
 */
export function groupTransactions(
  transactions: readonly Transaction[],
  timeZone: string,
): TransactionGroup[] {
  const day = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const pending = transactions.filter((item) => item.status === 'pending');
  const byDay = new Map<string, Transaction[]>();
  for (const item of transactions) {
    if (item.status === 'pending') {
      continue;
    }
    const key = day.format(new Date(item.bookedAt ?? item.createdAt));
    const group = byDay.get(key) ?? [];
    group.push(item);
    byDay.set(key, group);
  }
  const groups: TransactionGroup[] = [...byDay].map(([key, items]) => ({
    key,
    pending: false,
    date: key,
    items,
  }));
  return pending.length > 0
    ? [{ key: 'pending', pending: true, date: null, items: pending }, ...groups]
    : groups;
}
