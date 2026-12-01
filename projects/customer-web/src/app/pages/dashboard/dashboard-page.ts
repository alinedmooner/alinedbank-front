import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountCard, AccountsApi, AccountsStore, TransactionRow } from '@ab/feature/accounts';
import { SessionStore } from '@ab/shared/auth';
import { Button, Loader, MoneyPipe, SectionAction, SectionHeader } from '@ab/shared/ui';

/** Accounts shown on the dashboard before "All accounts". */
const ACCOUNTS_SHOWN = 3;

/** Transactions shown under "Recent activity". */
const RECENT_COUNT = 5;

/**
 * First page after sign-in: a greeting, the total available per currency, the main accounts and
 * the latest activity of the first account.
 *
 * Lives in the application rather than a feature library because it composes several features
 * (features do not import each other).
 *
 * @pattern Container (smart) component composing the accounts feature's data access and UI.
 */
@Component({
  selector: 'ab-dashboard-page',
  imports: [
    RouterLink,
    AccountCard,
    TransactionRow,
    Button,
    Loader,
    MoneyPipe,
    SectionHeader,
    SectionAction,
  ],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardPage implements OnInit {
  /** Signed-in customer. */
  protected readonly session = inject(SessionStore);

  /** Shared accounts state. */
  protected readonly accounts = inject(AccountsStore);

  /** Accounts API, for the recent activity. */
  private readonly api = inject(AccountsApi);

  /** Accounts shown on the dashboard. */
  protected readonly shownAccounts = computed(() =>
    this.accounts.accounts().slice(0, ACCOUNTS_SHOWN),
  );

  /** Account whose activity is shown: the first one. */
  protected readonly mainAccount = computed(() => this.accounts.accounts()[0]);

  /** Latest transactions of the main account; idle until there is one. */
  protected readonly recent = resource({
    params: () => this.mainAccount()?.id,
    loader: ({ params }) => this.api.transactions(params, { limit: RECENT_COUNT }),
  });

  /** Message shown when the error carries none. */
  protected readonly fallbackError = $localize`:@@accounts.error:We could not load your accounts.`;

  /** Loads the accounts, unless already loaded this session. */
  ngOnInit(): void {
    void this.accounts.load();
  }

  /** Loads the accounts again after a failure. */
  protected retry(): void {
    void this.accounts.load({ force: true });
  }
}
