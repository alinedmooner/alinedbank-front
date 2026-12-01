import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, Button, Loader, MoneyPipe } from '@ab/shared/ui';
import type { Payment, PaymentStatus } from '../data-access/payment';
import { isFinalStatus, paymentStatusTone } from '../data-access/payment-adapters';
import { PaymentAccounts } from '../data-access/payment-accounts';
import { PaymentsApi } from '../data-access/payments-api';

/** How often a payment in progress is checked, in milliseconds. */
const POLL_MS = 2000;

/** Badge label of each status. */
const STATUS_LABELS: Readonly<Record<PaymentStatus, string>> = {
  created: $localize`:@@payment.status.sending:Sending`,
  'pending-authorisation': $localize`:@@payment.status.waiting:Waiting for confirmation`,
  validated: $localize`:@@payment.status.sending:Sending`,
  screened: $localize`:@@payment.status.sending:Sending`,
  reserved: $localize`:@@payment.status.sending:Sending`,
  submitted: $localize`:@@payment.status.sending:Sending`,
  settled: $localize`:@@payment.status.sent:Sent`,
  rejected: $localize`:@@payment.status.rejected:Rejected`,
  returned: $localize`:@@payment.status.returned:Returned`,
  cancelled: $localize`:@@payment.status.cancelled:Cancelled`,
};

/**
 * Status and receipt of a payment. Checks the payment every two seconds until it is final;
 * when it settles, the accounts are reloaded so balances are current.
 *
 * @pattern Container (smart) component; polling stops at a final status or when the page goes.
 */
@Component({
  selector: 'ab-payment-status-page',
  imports: [RouterLink, Badge, Button, Loader, MoneyPipe],
  templateUrl: './payment-status-page.html',
  styleUrl: './payment-status-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentStatusPage {
  /** Payment id from the route. */
  readonly paymentId = input.required<string>();

  /** Payments API. */
  private readonly api = inject(PaymentsApi);

  /** Accounts port, to refresh balances. */
  private readonly accounts = inject(PaymentAccounts);

  /** Latest payment state. */
  protected readonly payment = signal<Payment | null>(null);

  /** Whether the payment failed. */
  protected readonly failed = computed(() => {
    const status = this.payment()?.status;
    return status !== undefined && status !== 'settled' && isFinalStatus(status);
  });

  /** Badge label. */
  protected readonly statusLabel = computed(() => {
    const status = this.payment()?.status;
    return status ? STATUS_LABELS[status] : '';
  });

  /** Badge tone. */
  protected readonly statusTone = computed(() => {
    const status = this.payment()?.status;
    return status ? paymentStatusTone(status) : 'neutral';
  });

  /** Loads the payment and keeps checking it until it is final. */
  constructor() {
    effect((onCleanup) => {
      const id = this.paymentId();
      let timer: ReturnType<typeof setTimeout> | undefined;
      let active = true;
      const check = async (): Promise<void> => {
        const latest = await this.api.get(id);
        if (!active) {
          return;
        }
        this.payment.set(latest);
        if (latest.status === 'settled') {
          void this.accounts.refresh();
        }
        if (!isFinalStatus(latest.status)) {
          timer = setTimeout(() => void check(), POLL_MS);
        }
      };
      void check();
      onCleanup(() => {
        active = false;
        clearTimeout(timer);
      });
    });
  }
}
