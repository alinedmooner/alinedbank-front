import type { Signal } from '@angular/core';
import type { Money } from '@ab/shared/util';

/** An account the customer can send money from. */
export interface AccountOption {
  /** Account identifier. */
  readonly id: string;
  /** Account name. */
  readonly name: string;
  /** Currency of the account. */
  readonly currency: string;
  /** Available balance. */
  readonly available: Money;
}

/**
 * Port through which the payments feature reaches the customer's accounts. The application
 * provides the adapter (over the accounts feature), so the two features stay independent.
 *
 * @pattern Port (ports and adapters); implemented outside the feature.
 */
export abstract class PaymentAccounts {
  /** Accounts money can leave from. */
  abstract readonly options: Signal<readonly AccountOption[]>;

  /**
   * Loads the accounts if needed.
   *
   * @returns Resolves once loaded.
   */
  abstract load(): Promise<void>;

  /**
   * Reloads the accounts after money moved, so balances are current.
   *
   * @returns Resolves once reloaded.
   */
  abstract refresh(): Promise<void>;
}
