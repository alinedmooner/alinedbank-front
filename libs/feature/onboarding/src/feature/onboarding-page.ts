import { DOCUMENT } from '@angular/common';
import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Loader } from '@ab/shared/ui';
import type {
  ConsentsChoice,
  OnboardingStep,
  PersonalDetailsForm,
} from '../data-access/onboarding';
import { OnboardingStore } from '../data-access/onboarding-store';
import { ConsentsStep } from '../ui/consents-step';
import { IdentityStep } from '../ui/identity-step';
import { PersonalDetailsStep } from '../ui/personal-details-step';
import { ReviewStep } from '../ui/review-step';

/** One entry of the progress indicator. */
interface ProgressStep {
  /** Step it stands for. */
  readonly step: OnboardingStep;
  /** Localized label. */
  readonly label: string;
}

/** Steps the customer completes, in order. */
const PROGRESS: readonly ProgressStep[] = [
  { step: 'personal-details', label: $localize`:@@onboarding.progress.details:Your details` },
  { step: 'identity', label: $localize`:@@onboarding.progress.identity:Identity` },
  { step: 'consents', label: $localize`:@@onboarding.progress.consents:Agreements` },
  { step: 'review', label: $localize`:@@onboarding.progress.review:Review` },
];

/** How often to check for the identity decision, in milliseconds. */
const IDENTITY_POLL_MS = 2000;

/** How often to check for the compliance decision, in milliseconds. */
const REVIEW_POLL_MS = 5000;

/**
 * The onboarding wizard: progress through four steps, the current step's form, and the
 * waiting and rejected states. Checks for decisions periodically while the KYC provider or
 * compliance decide, and opens the bank once the customer is active.
 *
 * @pattern Container (smart) component; the steps are presentational.
 */
@Component({
  selector: 'ab-onboarding-page',
  imports: [Loader, PersonalDetailsStep, IdentityStep, ConsentsStep, ReviewStep],
  templateUrl: './onboarding-page.html',
  styleUrl: './onboarding-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingPage implements OnInit {
  /** Onboarding state and commands. */
  protected readonly store = inject(OnboardingStore);

  /** Router, to open the bank when done. */
  private readonly router = inject(Router);

  /** Document, to leave for the KYC provider's hosted page. */
  private readonly document = inject(DOCUMENT);

  /** Steps of the progress indicator. */
  protected readonly progress = PROGRESS;

  /** Index of the current step in {@link PROGRESS}; past the end once submitted. */
  protected readonly currentIndex = computed(() => {
    const index = PROGRESS.findIndex((item) => item.step === this.store.step());
    return index === -1 ? PROGRESS.length : index;
  });

  /**
   * Error of the last request, for the steps that have no form to show it: identity, agreements and
   * review. Personal details shows its own, next to the fields.
   */
  protected readonly stepError = computed(() => {
    const error = this.store.error();
    if (!error || this.store.step() === 'personal-details') {
      return null;
    }
    return (
      error.title ??
      $localize`:@@onboarding.error.generic:Something went wrong. Try again in a moment.`
    );
  });

  /** Polls for decisions and opens the bank when the customer is active. */
  constructor() {
    effect((onCleanup) => {
      const step = this.store.step();
      const verifying =
        step === 'identity' && this.store.onboarding()?.identityVerification === 'in-progress';
      if (step === 'done') {
        void this.router.navigateByUrl('/');
        return;
      }
      if (step === 'under-review' || verifying) {
        const timer = setInterval(
          () => void this.store.load(),
          step === 'under-review' ? REVIEW_POLL_MS : IDENTITY_POLL_MS,
        );
        onCleanup(() => clearInterval(timer));
      }
    });
  }

  /** Reads the onboarding state. */
  ngOnInit(): void {
    void this.store.load();
  }

  /**
   * Saves the personal details.
   *
   * @param details - Valid details from the form.
   */
  protected saveDetails(details: PersonalDetailsForm): void {
    void this.store.savePersonalDetails(details);
  }

  /** Starts identity verification, leaving for the provider's page when it has one. */
  protected async startVerification(): Promise<void> {
    const verification = await this.store.startIdentityVerification();
    if (verification?.providerUrl) {
      this.document.defaultView?.location.assign(verification.providerUrl);
    }
  }

  /**
   * Records the consents.
   *
   * @param choice - Accepted versions and marketing choice.
   */
  protected saveConsents(choice: ConsentsChoice): void {
    void this.store.saveConsents(choice);
  }

  /** Submits the application. */
  protected submit(): void {
    void this.store.submit();
  }
}
