import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, Card, MoneyPipe } from '@ab/shared/ui';
import { maskAccountNumber } from '@ab/shared/util';
import type { AccountSummary } from '../data-access/account';
import { accountTypeLabel } from './account-labels';

/**
 * One account in a list: type and currency, name, masked number, available balance and ledger
 * balance; the whole card links to the account. Blocked accounts carry a "Blocked" badge.
 *
 * @pattern Presentational (dumb) component: renders its input, no injected state.
 */
@Component({
  selector: 'ab-account-card',
  imports: [RouterLink, Card, Badge, MoneyPipe],
  templateUrl: './account-card.html',
  styleUrl: './account-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCard {
  /** Account to show. */
  readonly account = input.required<AccountSummary>();

  /** Mono eyebrow: account type and currency. */
  protected readonly eyebrow = computed(
    () => `${accountTypeLabel(this.account().type)} · ${this.account().currency}`,
  );

  /** Account number masked to its last four characters. */
  protected readonly masked = computed(() => maskAccountNumber(this.account().identifier.value));

  /** Whether money cannot leave the account. */
  protected readonly blocked = computed(() => this.account().status === 'blocked');
}
