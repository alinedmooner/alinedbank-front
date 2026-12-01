import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Badge, Button, Checkbox } from '@ab/shared/ui';
import type { PayeeVerification } from '../data-access/payment';

/**
 * Result of the verification of payee, worded as the EU Instant Payments Regulation expects:
 * a match, a close match with the holder's real name, a mismatch that the customer must
 * acknowledge before continuing, or a check that could not be done.
 *
 * @pattern Presentational component.
 */
@Component({
  selector: 'ab-payee-verification-notice',
  imports: [Badge, Button, Checkbox],
  templateUrl: './payee-verification-notice.html',
  styleUrl: './payee-verification-notice.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PayeeVerificationNotice {
  /** Verification result. */
  readonly verification = input.required<PayeeVerification>();

  /** Name the customer typed or saved. */
  readonly typedName = input.required<string>();

  /** Emitted when the customer adopts the holder's name. */
  readonly useMatchedName = output<void>();

  /** Emitted when the customer acknowledges, or withdraws, the mismatch risk. */
  readonly acknowledgedChange = output<boolean>();

  /**
   * Forwards the acknowledgement checkbox.
   *
   * @param event - Change event of the checkbox.
   */
  protected onAcknowledge(event: Event): void {
    this.acknowledgedChange.emit((event.target as HTMLInputElement).checked);
  }
}
