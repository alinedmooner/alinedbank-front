import { ChangeDetectionStrategy, Component, booleanAttribute, input, output } from '@angular/core';
import { Button, Loader } from '@ab/shared/ui';
import type { IdentityVerificationStatus } from '../data-access/onboarding';

/**
 * Second onboarding step: explains the identity check (document photo and a selfie with a
 * liveness check, run by the KYC provider) and starts it; shows progress while the provider
 * decides.
 *
 * @pattern Presentational component; the page starts the verification.
 */
@Component({
  selector: 'ab-identity-step',
  imports: [Button, Loader],
  templateUrl: './identity-step.html',
  styleUrl: './onboarding-step.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IdentityStep {
  /** Progress of the identity check. */
  readonly status = input.required<IdentityVerificationStatus>();

  /** Whether the verification is being started. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted when the customer starts the check. */
  readonly start = output<void>();
}
