import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MARKET } from '@ab/shared/market';
import { Button, MoneyPipe } from '@ab/shared/ui';
import type { AuthorisationInput } from '../data-access/payment';
import { PaymentAccounts } from '../data-access/payment-accounts';
import { BeneficiariesStore } from '../data-access/beneficiaries-store';
import { TransferStore } from '../data-access/transfer-store';
import { PayeeVerificationNotice } from '../ui/payee-verification-notice';
import { ScaChallenge } from '../ui/sca-challenge';
import type { TransferReview } from '../ui/transfer-form';
import { TransferForm } from '../ui/transfer-form';

/**
 * "Send money": form, review with verification of payee, and strong customer authentication;
 * then the payment's status page.
 *
 * @pattern Container (smart) component over the page-scoped {@link TransferStore}.
 */
@Component({
  selector: 'ab-transfer-page',
  imports: [RouterLink, TransferForm, PayeeVerificationNotice, ScaChallenge, Button, MoneyPipe],
  templateUrl: './transfer-page.html',
  styleUrl: './transfer-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TransferStore],
})
export class TransferPage implements OnInit {
  /** Payee to preselect, from the `beneficiary` query parameter. */
  readonly beneficiary = input<string | undefined>(undefined);

  /** The transfer in progress. */
  protected readonly store = inject(TransferStore);

  /** Accounts money can leave from. */
  protected readonly accounts = inject(PaymentAccounts);

  /** Saved beneficiaries. */
  protected readonly beneficiaries = inject(BeneficiariesStore);

  /** Market, for rail names. */
  private readonly market = inject(MARKET);

  /** Router, for the status page. */
  private readonly router = inject(Router);

  /** Source account of the transfer under review. */
  protected readonly debtor = computed(() =>
    this.accounts.options().find((account) => account.id === this.store.draft()?.debtorAccountId),
  );

  /** Payee account in display format. */
  protected readonly creditorIdentifier = computed(() => {
    const value = this.store.draft()?.creditorIdentifier.value ?? '';
    return this.market.accountIdentifier.format(value);
  });

  /** Name of the chosen rail. */
  protected readonly railName = computed(
    () => this.market.paymentRails.find((rail) => rail.id === this.store.draft()?.rail)?.name ?? '',
  );

  /** Loads the accounts and beneficiaries. */
  ngOnInit(): void {
    void this.accounts.load();
    void this.beneficiaries.load();
  }

  /**
   * Starts the review.
   *
   * @param value - Transfer from the form.
   */
  protected onReview(value: TransferReview): void {
    void this.store.review(value.draft, value.save);
  }

  /**
   * Authorises the payment and opens its status page; a cancelled payment opens it too.
   *
   * @param confirmation - Code or passkey assertion.
   */
  protected async onAuthorise(confirmation: AuthorisationInput): Promise<void> {
    const authorised = await this.store.authorise(confirmation);
    const payment = this.store.payment();
    if (payment && (authorised || this.store.error()?.status === 409)) {
      await this.router.navigateByUrl(`/payments/${payment.id}`);
    }
  }
}
