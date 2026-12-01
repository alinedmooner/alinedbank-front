import type { OnboardingState, PersonalDetailsForm } from '../data-access/onboarding';

/** Valid personal details of a Spanish applicant. */
export const DETAILS: PersonalDetailsForm = {
  firstName: 'Nuria',
  lastName: 'Gómez',
  dateOfBirth: '1995-05-20',
  nationality: 'ES',
  taxId: '48151623L',
  address: {
    line1: 'Calle Mayor 1',
    line2: '',
    city: 'Madrid',
    postalCode: '28013',
    region: '',
    country: 'ES',
  },
};

/** Onboarding state of a customer who has just registered. */
export const FRESH: OnboardingState = {
  status: 'pending-kyc',
  personalDetails: null,
  identityVerification: 'not-started',
  consents: null,
  requiredDocuments: [
    { type: 'terms', version: '2026-11', url: '/legal/terms' },
    { type: 'privacy', version: '2026-11', url: '/legal/privacy' },
  ],
  canSubmit: false,
  step: 'personal-details',
};
