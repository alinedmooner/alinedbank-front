import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Button, Checkbox } from '@ab/shared/ui';
import type { ConsentsChoice, LegalDocument } from '../data-access/onboarding';

/** Checkbox model of the step. */
interface ConsentsModel {
  /** Terms and conditions accepted. */
  terms: boolean;
  /** Privacy notice accepted. */
  privacy: boolean;
  /** Marketing communications wanted; off by default. */
  marketing: boolean;
}

/**
 * Third onboarding step: accept the terms and the privacy notice (both required, linked to the
 * current versions) and choose marketing, which is off unless the customer opts in (GDPR).
 *
 * @pattern Presentational component with a Signal Forms model; the page records the choice.
 */
@Component({
  selector: 'ab-consents-step',
  imports: [FormField, Checkbox, Button],
  templateUrl: './consents-step.html',
  styleUrl: './onboarding-step.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConsentsStep {
  /** Documents to accept, current versions. */
  readonly documents = input.required<readonly LegalDocument[]>();

  /** Whether the page is saving. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted with the accepted versions and the marketing choice. */
  readonly save = output<ConsentsChoice>();

  /** Checkbox state. */
  protected readonly model = signal<ConsentsModel>({
    terms: false,
    privacy: false,
    marketing: false,
  });

  /** Signal form over the checkboxes. */
  protected readonly consents = form(this.model);

  /** Whether the customer tried to continue without the required documents. */
  protected readonly missing = signal(false);

  /** Terms and conditions document. */
  protected readonly terms = computed(() => this.documents().find((doc) => doc.type === 'terms'));

  /** Privacy notice document. */
  protected readonly privacy = computed(() =>
    this.documents().find((doc) => doc.type === 'privacy'),
  );

  /**
   * Emits the choice when both documents are accepted.
   *
   * @param event - Submit event, whose default navigation is prevented.
   */
  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { terms, privacy, marketing } = this.model();
    const termsDocument = this.terms();
    const privacyDocument = this.privacy();
    if (!terms || !privacy || !termsDocument || !privacyDocument) {
      this.missing.set(true);
      return;
    }
    this.missing.set(false);
    this.save.emit({
      termsVersion: termsDocument.version,
      privacyVersion: privacyDocument.version,
      marketing,
    });
  }
}
