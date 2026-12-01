import type { CustomerStatus } from '@ab/shared/auth';

/** Progress of the identity check with the KYC provider. */
export type IdentityVerificationStatus =
  'not-started' | 'in-progress' | 'approved' | 'rejected' | 'manual-review';

/**
 * Where the customer is in onboarding: the next step to complete, waiting for the decision,
 * rejected, or done (the customer can bank).
 */
export type OnboardingStep =
  'personal-details' | 'identity' | 'consents' | 'review' | 'under-review' | 'rejected' | 'done';

/** Postal address as edited in the form; optional parts are empty strings. */
export interface AddressForm {
  /** Street and number. */
  readonly line1: string;
  /** Floor, door, building; optional. */
  readonly line2: string;
  /** City or town. */
  readonly city: string;
  /** Postal code. */
  readonly postalCode: string;
  /** Province or state; optional. */
  readonly region: string;
  /** ISO 3166-1 alpha-2 country. */
  readonly country: string;
}

/** Personal details as edited in the form. */
export interface PersonalDetailsForm {
  /** Given name. */
  readonly firstName: string;
  /** Family names. */
  readonly lastName: string;
  /** Date of birth, ISO 8601. */
  readonly dateOfBirth: string;
  /** ISO 3166-1 alpha-2 nationality. */
  readonly nationality: string;
  /** DNI/NIE (Spain) or CURP (Mexico). */
  readonly taxId: string;
  /** Residential address. */
  readonly address: AddressForm;
}

/** A legal document the customer must accept. */
export interface LegalDocument {
  /** Terms and conditions or privacy notice. */
  readonly type: 'terms' | 'privacy';
  /** Version to accept. */
  readonly version: string;
  /** Where to read it. */
  readonly url: string;
}

/** What the customer accepted and when. */
export interface ConsentsRecord {
  /** Accepted terms version. */
  readonly termsVersion: string;
  /** Accepted privacy notice version. */
  readonly privacyVersion: string;
  /** Whether the customer agreed to marketing. */
  readonly marketing: boolean;
  /** When, ISO 8601. */
  readonly acceptedAt: string;
}

/** What the customer accepts in the consents step. */
export interface ConsentsChoice {
  /** Terms version shown to the customer. */
  readonly termsVersion: string;
  /** Privacy notice version shown to the customer. */
  readonly privacyVersion: string;
  /** Marketing choice; off unless the customer opts in. */
  readonly marketing: boolean;
}

/** Onboarding state of the signed-in customer. */
export interface OnboardingState {
  /** Relationship state. */
  readonly status: CustomerStatus;
  /** Saved personal details, if any. */
  readonly personalDetails: PersonalDetailsForm | null;
  /** Identity check progress. */
  readonly identityVerification: IdentityVerificationStatus;
  /** Recorded consents, if any. */
  readonly consents: ConsentsRecord | null;
  /** Documents to accept, current versions. */
  readonly requiredDocuments: readonly LegalDocument[];
  /** Whether the application can be submitted. */
  readonly canSubmit: boolean;
  /** Next step for the customer. */
  readonly step: OnboardingStep;
}

/** A started identity verification. */
export interface VerificationSession {
  /** Identifier of the verification. */
  readonly id: string;
  /** Hosted capture page of the provider, or `null` when the check runs without one. */
  readonly providerUrl: string | null;
}
