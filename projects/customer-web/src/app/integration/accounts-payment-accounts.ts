import { Injectable, computed, inject } from '@angular/core';
import { AccountsStore } from '@ab/feature/accounts';
import type { AccountOption } from '@ab/feature/payments';
import { PaymentAccounts } from '@ab/feature/payments';

/**
 * Adapter that gives the payments feature the customer's accounts from the accounts feature:
 * only active accounts can send money.
 *
 * @pattern Adapter for the payments feature's {@link PaymentAccounts} port.
 */
// oxlint-disable-next-line @angular-eslint/use-injectable-provided-in -- provided on the payments route, where the port is needed.
@Injectable()
export class AccountsPaymentAccounts extends PaymentAccounts {
  /** Accounts state. */
  private readonly store = inject(AccountsStore);

  /** Active accounts with their available balance. */
  override readonly options = computed<readonly AccountOption[]>(() =>
    this.store
      .accounts()
      .filter((account) => account.status === 'active')
      .map((account) => ({
        id: account.id,
        name: account.name,
        currency: account.currency,
        available: account.availableBalance,
      })),
  );

  /**
   * Loads the accounts if needed.
   *
   * @returns Resolves once loaded.
   */
  override load(): Promise<void> {
    return this.store.load();
  }

  /**
   * Reloads the accounts after money moved.
   *
   * @returns Resolves once reloaded.
   */
  override refresh(): Promise<void> {
    return this.store.load({ force: true });
  }
}
