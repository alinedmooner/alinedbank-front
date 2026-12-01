import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { MARKET } from '@ab/shared/market';
import { Button } from '@ab/shared/ui';
import type { PersonalDetailsForm } from '../data-access/onboarding';

/**
 * Last onboarding step: a summary of the application and the submit action.
 *
 * @pattern Presentational component; the page submits.
 */
@Component({
  selector: 'ab-review-step',
  imports: [DatePipe, Button],
  templateUrl: './review-step.html',
  styleUrl: './onboarding-step.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewStep {
  /** Saved personal details. */
  readonly details = input.required<PersonalDetailsForm>();

  /** Whether the application is being submitted. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted when the customer submits. */
  readonly submitApplication = output<void>();

  /** Market, for the tax identifier label. */
  protected readonly market = inject(MARKET);

  /** Country names in the application language. */
  private readonly regionNames = new Intl.DisplayNames([inject(LOCALE_ID)], { type: 'region' });

  /** Full name. */
  protected readonly fullName = computed(
    () => `${this.details().firstName} ${this.details().lastName}`,
  );

  /** Nationality name. */
  protected readonly nationality = computed(
    () => this.regionNames.of(this.details().nationality) ?? this.details().nationality,
  );

  /** One-line address. */
  protected readonly address = computed(() => {
    const { line1, line2, postalCode, city } = this.details().address;
    return [line1, line2, `${postalCode} ${city}`].filter(Boolean).join(', ');
  });
}
