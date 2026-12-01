import { Clipboard } from '@angular/cdk/clipboard';
import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  resource,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiError } from '@ab/shared/data-access';
import {
  Button,
  IconButton,
  Loader,
  MoneyPipe,
  TabButton,
  TabList,
  TabPanel,
  Tabs,
  ToastStore,
  Tooltip,
} from '@ab/shared/ui';
import { AccountsApi } from '../data-access/accounts-api';
import type { TransactionFilterValue } from '../data-access/transactions-store';
import { TransactionsStore } from '../data-access/transactions-store';
import { accountTypeLabel, identifierLabel } from '../ui/account-labels';
import { TransactionFilters } from '../ui/transaction-filters';
import { TransactionRow } from '../ui/transaction-row';
import { groupTransactions } from '../util/group-transactions';

/**
 * One account: balances, account number with a copy action, transaction history (with filters
 * and paging) and product details in tabs. Answers
 * "Account not found" when the API returns 404, which it also does for other customers'
 * accounts.
 *
 * @pattern Container (smart) component; the account is a `resource` keyed by the route
 * parameter, bound through router input binding.
 */
@Component({
  selector: 'ab-account-detail-page',
  imports: [
    RouterLink,
    DatePipe,
    Button,
    IconButton,
    Loader,
    MoneyPipe,
    Tooltip,
    Tabs,
    TabList,
    TabButton,
    TabPanel,
    TransactionFilters,
    TransactionRow,
  ],
  templateUrl: './account-detail-page.html',
  styleUrl: './account-detail-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransactionsStore],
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

  /** Transaction history of this page's account. */
  protected readonly history = inject(TransactionsStore);

  /** Time zone whose calendar days group the history. */
  private readonly timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  /** Tab shown, `transactions` or `details`. */
  protected selectedTab: string | undefined = 'transactions';

  /** History grouped for display. */
  protected readonly groups = computed(() =>
    groupTransactions(this.history.items(), this.timeZone),
  );

  /** Loads the history whenever the account changes. */
  constructor() {
    effect(() => {
      const id = this.accountId();
      untracked(() => void this.history.load(id));
    });
  }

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

  /** Message shown when a history error carries none. */
  protected readonly historyError = $localize`:@@transactions.error:We could not load your transactions.`;

  /** Accessible name of the copy button. */
  protected readonly copyLabel = computed(
    () => $localize`:@@accounts.copy:Copy ${this.identifierName()}:identifier:`,
  );

  /**
   * Applies the filters chosen by the customer, skipping the initial unfiltered value.
   *
   * @param filters - Filters from the filter bar.
   */
  protected filter(filters: TransactionFilterValue): void {
    const untouched =
      this.history.filters() === null &&
      filters.direction === 'all' &&
      !filters.q &&
      !filters.from &&
      !filters.to;
    if (!untouched) {
      void this.history.applyFilters(filters);
    }
  }

  /** Retries the failed history request. */
  protected retryHistory(): void {
    void (this.history.items().length > 0
      ? this.history.loadMore()
      : this.history.load(this.accountId()));
  }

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
