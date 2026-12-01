import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, form, maxLength, submit, validate } from '@angular/forms/signals';
import type { ApiError } from '@ab/shared/data-access';
import { Button, Control, Field } from '@ab/shared/ui';
import { formatMoney } from '@ab/shared/util';
import type { Authorisation, AuthorisationInput } from '../data-access/payment';
import { PASSKEYS_AVAILABLE, PasskeyClient } from '../data-access/passkey-client';

/** Six digits. */
const OTP_SHAPE = /^\d{6}$/;

/**
 * Strong customer authentication of one payment. States exactly what is being confirmed
 * (amount and payee from the bank's challenge: dynamic linking), then takes the one-time code
 * sent to the customer's phone, or a passkey when available.
 *
 * @pattern Presentational component with a Signal Forms model; the page authorises.
 */
@Component({
  selector: 'ab-sca-challenge',
  imports: [FormField, Field, Control, Button],
  templateUrl: './sca-challenge.html',
  styleUrl: './sca-challenge.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScaChallenge {
  /** Challenge of the payment. */
  readonly authorisation = input.required<Authorisation>();

  /** Error of the last attempt. */
  readonly serverError = input<ApiError | null>(null);

  /** Whether an attempt is in flight. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted with the code or the passkey assertion. */
  readonly confirm = output<AuthorisationInput>();

  /** Locale, to state the amount. */
  private readonly locale = inject(LOCALE_ID);

  /** Browser passkey client. */
  private readonly passkeys = inject(PasskeyClient);

  /** Whether the browser supports passkeys. */
  private readonly passkeysAvailable = inject(PASSKEYS_AVAILABLE);

  /** Code model. */
  protected readonly model = signal({ otp: '' });

  /** Code form. */
  protected readonly code = form(this.model, (path) => {
    maxLength(path.otp, 6);
    validate(path.otp, ({ value }) =>
      OTP_SHAPE.test(value())
        ? null
        : { kind: 'otp', message: $localize`:@@sca.error.otp:Enter the 6-digit code.` },
    );
  });

  /** What the customer confirms, from the bank's challenge. */
  protected readonly linking = computed(() => {
    const amount = formatMoney(this.authorisation().amount, this.locale);
    const payee = this.authorisation().payeeName;
    return $localize`:@@sca.linking:Confirm sending ${amount}:amount: to ${payee}:payee:.`;
  });

  /** Whether the passkey option is offered. */
  protected readonly passkeyOffered = computed(
    () =>
      this.passkeysAvailable &&
      this.authorisation().methods.includes('passkey') &&
      this.authorisation().passkeyChallenge !== null,
  );

  /** Error for the code field returned by the bank. */
  protected readonly serverMessage = computed(() => {
    const error = this.serverError();
    return error ? (error.fieldError('otp')?.message ?? error.title ?? undefined) : undefined;
  });

  /**
   * Sends a valid code.
   *
   * @param event - Submit event, whose default navigation is prevented.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.code, {
      action: async () => {
        this.confirm.emit({ method: 'otp', otp: this.model().otp });
      },
    });
  }

  /** Confirms with a passkey bound to the payment's challenge. */
  protected async usePasskey(): Promise<void> {
    const challenge = this.authorisation().passkeyChallenge;
    if (!challenge) {
      return;
    }
    const assertion = await this.passkeys.assert(challenge).catch(() => null);
    if (assertion) {
      this.confirm.emit({ method: 'passkey', passkeyAssertion: assertion });
    }
  }
}
