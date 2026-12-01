import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button, Loader, MoneyPipe } from '@ab/shared/ui';
import { AccountsStore } from '../data-access/accounts-store';
import { AccountCard } from '../ui/account-card';

/**
 * Lists the customer's accounts with the total available per currency, and handles the
 * loading, error and empty states.
 *
 * @pattern Container (smart) component over the {@link AccountsStore}.
 */
@Component({
  selector: 'ab-accounts-page',
  imports: [AccountCard, Button, Loader, MoneyPipe],
  templateUrl: './accounts-page.html',
  styleUrl: './accounts-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountsPage implements OnInit {
  /** Shared accounts state. */
  protected readonly store = inject(AccountsStore);

  /** Message shown when the error carries none. */
  protected readonly fallbackError = $localize`:@@accounts.error:We could not load your accounts.`;

  /** Loads the accounts, unless already loaded this session. */
  ngOnInit(): void {
    void this.store.load();
  }

  /** Loads the accounts again after a failure. */
  protected retry(): void {
    void this.store.load({ force: true });
  }
}
