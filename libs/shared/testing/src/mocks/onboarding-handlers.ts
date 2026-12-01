import { HttpResponse, http } from 'msw';
import type { ApiComponents } from '@ab/shared/data-access';
import { isValidCurp, isValidSpanishTaxId } from '@ab/shared/util';
import type { MockCustomer } from './mock-state';
import { mockSession } from './mock-state';
import { problemResponse } from './problem';
import { currentScenario } from './scenario';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** How long the simulated KYC provider takes to decide, in milliseconds. */
const VERIFICATION_MS = 3000;

/** How long the simulated compliance review takes, in milliseconds. */
const REVIEW_MS = 5000;

/** Current versions of the legal documents. */
const DOCUMENTS: Schemas['LegalDocument'][] = [
  { type: 'TERMS', version: '2026-11', url: '/legal/terms' },
  { type: 'PRIVACY', version: '2026-11', url: '/legal/privacy' },
];

/**
 * Applies the simulated provider and compliance decisions that are due. Scenarios:
 * `kyc-rejected`, `kyc-review` (manual review, then approved), `kyc-pending` (never decided).
 *
 * @param customer - Customer whose onboarding advances.
 */
export function settleOnboarding(customer: MockCustomer): void {
  const scenario = currentScenario();
  mockSession.update((current) => {
    const onboarding = current.onboarding;
    if (
      onboarding.identityVerification === 'IN_PROGRESS' &&
      onboarding.verificationStartedAt !== null &&
      Date.now() - onboarding.verificationStartedAt >= VERIFICATION_MS &&
      scenario !== 'kyc-pending'
    ) {
      onboarding.identityVerification =
        scenario === 'kyc-rejected'
          ? 'REJECTED'
          : scenario === 'kyc-review'
            ? 'MANUAL_REVIEW'
            : 'APPROVED';
    }
    if (
      current.status === 'UNDER_REVIEW' &&
      onboarding.submittedAt !== null &&
      Date.now() - onboarding.submittedAt >= REVIEW_MS &&
      scenario !== 'kyc-pending'
    ) {
      current.status = 'ACTIVE';
    }
  });
  Object.assign(customer, mockSession.customer());
}

/**
 * Whether every step is complete.
 *
 * @param onboarding - Onboarding progress.
 * @returns `true` when the application can be submitted.
 */
function canSubmit(onboarding: MockCustomer['onboarding']): boolean {
  return (
    onboarding.personalDetails !== null &&
    (onboarding.identityVerification === 'APPROVED' ||
      onboarding.identityVerification === 'MANUAL_REVIEW') &&
    onboarding.consents !== null
  );
}

/**
 * The onboarding state as the API returns it.
 *
 * @param customer - Signed-in customer.
 * @returns The response body.
 */
function state(customer: MockCustomer): Schemas['Onboarding'] {
  return {
    status: customer.status,
    personalDetails: customer.onboarding.personalDetails,
    identityVerification: customer.onboarding.identityVerification,
    consents: customer.onboarding.consents,
    requiredDocuments: DOCUMENTS,
    canSubmit: customer.status === 'PENDING_KYC' && canSubmit(customer.onboarding),
  };
}

/**
 * Age in whole years on today's date.
 *
 * @param dateOfBirth - ISO 8601 date.
 * @returns The age.
 */
function age(dateOfBirth: string): number {
  const today = new Date(Date.now());
  const birth = new Date(`${dateOfBirth}T00:00:00Z`);
  let years = today.getUTCFullYear() - birth.getUTCFullYear();
  const beforeBirthday =
    today.getUTCMonth() < birth.getUTCMonth() ||
    (today.getUTCMonth() === birth.getUTCMonth() && today.getUTCDate() < birth.getUTCDate());
  if (beforeBirthday) {
    years--;
  }
  return years;
}

/**
 * Validates personal details like the back-end must.
 *
 * @param details - Request body.
 * @returns Field errors, empty when valid.
 */
function validate(details: Schemas['PersonalDetails']): Schemas['FieldError'][] {
  const errors: Schemas['FieldError'][] = [];
  const validTaxId =
    details.nationality === 'MX' || details.address.country === 'MX'
      ? isValidCurp(details.taxId)
      : isValidSpanishTaxId(details.taxId);
  if (!validTaxId) {
    errors.push({ field: 'taxId', code: 'invalid_tax_id', message: 'Enter a valid DNI or NIE.' });
  }
  if (!details.dateOfBirth || age(details.dateOfBirth) < 18) {
    errors.push({
      field: 'dateOfBirth',
      code: 'underage',
      message: 'You must be 18 or older to open an account.',
    });
  }
  return errors;
}

/**
 * Response for requests without a session.
 *
 * @returns A 401 problem response.
 */
function unauthenticated(): Response {
  return problemResponse({ status: 401, code: 'unauthenticated', title: 'Sign in to continue.' });
}

/**
 * Mock handlers of the onboarding endpoints. Decisions are time-based (verification 3 s, review
 * 5 s) so the journey can be followed in the browser.
 */
export const onboardingHandlers = [
  http.get('*/api/v1/onboarding', () => {
    const customer = mockSession.customer();
    if (!customer) {
      return unauthenticated();
    }
    settleOnboarding(customer);
    return HttpResponse.json(state(customer));
  }),
  http.put('*/api/v1/onboarding/personal-details', async ({ request }) => {
    const customer = mockSession.customer();
    if (!customer) {
      return unauthenticated();
    }
    if (customer.status !== 'PENDING_KYC') {
      return problemResponse({
        status: 409,
        code: 'onboarding_closed',
        title: 'Your application is already submitted.',
      });
    }
    const details = (await request.json()) as Schemas['PersonalDetails'];
    const errors = validate(details);
    if (errors.length > 0) {
      return problemResponse({
        status: 422,
        code: 'validation_failed',
        title: 'Check the highlighted fields.',
        errors,
      });
    }
    mockSession.update((current) => {
      current.onboarding.personalDetails = details;
    });
    return HttpResponse.json(state(mockSession.customer() as MockCustomer));
  }),
  http.post('*/api/v1/onboarding/identity-verification', () => {
    const customer = mockSession.customer();
    if (!customer) {
      return unauthenticated();
    }
    if (!customer.onboarding.personalDetails) {
      return problemResponse({
        status: 409,
        code: 'personal_details_missing',
        title: 'Add your personal details first.',
      });
    }
    mockSession.update((current) => {
      current.onboarding.identityVerification = 'IN_PROGRESS';
      current.onboarding.verificationStartedAt = Date.now();
    });
    return HttpResponse.json(
      { id: 'idv_mock', status: 'IN_PROGRESS', providerUrl: null },
      { status: 201 },
    );
  }),
  http.put('*/api/v1/onboarding/consents', async ({ request }) => {
    const customer = mockSession.customer();
    if (!customer) {
      return unauthenticated();
    }
    const choice = (await request.json()) as Schemas['ConsentsInput'];
    const current = DOCUMENTS[0]?.version;
    if (choice.termsVersion !== current || choice.privacyVersion !== current) {
      return problemResponse({
        status: 422,
        code: 'outdated_version',
        title: 'Accept the current documents.',
      });
    }
    mockSession.update((customerState) => {
      customerState.onboarding.consents = {
        ...choice,
        acceptedAt: new Date(Date.now()).toISOString(),
      };
    });
    return HttpResponse.json(state(mockSession.customer() as MockCustomer));
  }),
  http.post('*/api/v1/onboarding/submit', () => {
    const customer = mockSession.customer();
    if (!customer) {
      return unauthenticated();
    }
    settleOnboarding(customer);
    if (customer.status !== 'PENDING_KYC' || !canSubmit(customer.onboarding)) {
      return problemResponse({
        status: 409,
        code: 'onboarding_incomplete',
        title: 'Complete every step first.',
      });
    }
    mockSession.update((current) => {
      current.status = 'UNDER_REVIEW';
      current.onboarding.submittedAt = Date.now();
    });
    return HttpResponse.json(state(mockSession.customer() as MockCustomer));
  }),
];
