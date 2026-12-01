import { Clipboard } from '@angular/cdk/clipboard';
import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  resource,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiError } from '@ab/shared/data-access';
import { Button, IconButton, Loader, MoneyPipe, ToastStore, Tooltip } from '@ab/shared/ui';
import { AccountsApi } from '../data-access/accounts-api';
import { accountTypeLabel, identifierLabel } from '../ui/account-labels';

/**
 * One account: balances, account number with a copy action, and product details. Answers
 * "Account not found" when the API returns 404, which it also does for other customers'
 * accounts.
 *
 * @pattern Container (smart) component; the account is a `resource` keyed by the route
 * parameter, bound through router input binding.
 */
@Component({
  selector: 'ab-account-detail-page',
  imports: [RouterLink, DatePipe, Button, IconButton, Loader, MoneyPipe, Tooltip],
  templateUrl: './account-detail-page.html',
  styleUrl: './account-detail-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountDetailPage {
  /** Account id from the route (`/accounts/:accountId`). */
  readonly accountId = input.required<string>();

  /** Accounts API. */
  private readonly api = inject(AccountsApi);

  /** System clipboard. */
  private readonly clipboard = inject(Clipboard);

  /** Toasts, to confirm the copy. */
  private readonly toasts = inject(ToastStore);

  /** The account, loaded whenever the route parameter changes. */
  protected readonly account = resource({
    params: () => this.accountId(),
    loader: ({ params }) => this.api.get(params),
  });

  /** Whether the API answered that the account does not exist. */
  protected readonly notFound = computed(() => {
    const error = this.account.error();
    return error instanceof ApiError && error.status === 404;
  });

  /** Eyebrow: product type and currency. */
  protected readonly eyebrow = computed(() => {
    const account = this.account.value();
    return account ? `${accountTypeLabel(account.type)} · ${account.currency}` : '';
  });

  /** Label of the account number ("IBAN" or "CLABE"). */
  protected readonly identifierName = computed(() => {
    const account = this.account.value();
    return account ? identifierLabel(account.identifier) : '';
  });

  /** Accessible name of the copy button. */
  protected readonly copyLabel = computed(
    () => $localize`:@@accounts.copy:Copy ${this.identifierName()}:identifier:`,
  );

  /** Copies the account number in electronic format and confirms it. */
  protected copyIdentifier(): void {
    const account = this.account.value();
    if (account && this.clipboard.copy(account.identifier.value)) {
      this.toasts.show({
        title: $localize`:@@accounts.copied:${identifierLabel(account.identifier)}:identifier: copied.`,
        tone: 'success',
        duration: 3000,
      });
    }
  }
}
