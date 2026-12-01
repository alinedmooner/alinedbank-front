import { toCustomerStatus } from '@ab/shared/auth';
import type { ApiComponents } from '@ab/shared/data-access';
import { normalizeTaxId } from '@ab/shared/util';
import type {
  IdentityVerificationStatus,
  OnboardingState,
  OnboardingStep,
  PersonalDetailsForm,
} from './onboarding';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** Identity verification statuses as sent by the API, mapped to the front-end ones. */
const VERIFICATION: Readonly<
  Record<Schemas['IdentityVerificationStatus'], IdentityVerificationStatus>
> = {
  NOT_STARTED: 'not-started',
  IN_PROGRESS: 'in-progress',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  MANUAL_REVIEW: 'manual-review',
};

/**
 * Decides the customer's next onboarding step.
 *
 * @param dto - Onboarding state from the API.
 * @returns The step to show.
 */
function nextStep(dto: Schemas['Onboarding']): OnboardingStep {
  switch (dto.status) {
    case 'UNDER_REVIEW':
      return 'under-review';
    case 'ACTIVE':
    case 'RESTRICTED':
      return 'done';
    case 'CLOSED':
      return 'rejected';
    default:
      break;
  }
  if (dto.identityVerification === 'REJECTED') {
    return 'rejected';
  }
  if (!dto.personalDetails) {
    return 'personal-details';
  }
  if (dto.identityVerification === 'NOT_STARTED' || dto.identityVerification === 'IN_PROGRESS') {
    return 'identity';
  }
  return dto.consents ? 'review' : 'consents';
}

/**
 * Maps the API personal details to the form model.
 *
 * @param dto - Personal details from the API.
 * @returns The form model, with empty strings for absent optional parts.
 */
function toPersonalDetailsForm(dto: Schemas['PersonalDetails']): PersonalDetailsForm {
  return {
    firstName: dto.firstName,
    lastName: dto.lastName,
    dateOfBirth: dto.dateOfBirth,
    nationality: dto.nationality,
    taxId: dto.taxId,
    address: {
      line1: dto.address.line1,
      line2: dto.address.line2 ?? '',
      city: dto.address.city,
      postalCode: dto.address.postalCode,
      region: dto.address.region ?? '',
      country: dto.address.country,
    },
  };
}

/**
 * Maps the onboarding state and derives the next step.
 *
 * @param dto - Body of `GET /onboarding` and of the onboarding commands.
 * @returns The onboarding model.
 * @pattern Adapter.
 */
export function toOnboarding(dto: Schemas['Onboarding']): OnboardingState {
  return {
    status: toCustomerStatus(dto.status),
    personalDetails: dto.personalDetails ? toPersonalDetailsForm(dto.personalDetails) : null,
    identityVerification: VERIFICATION[dto.identityVerification],
    consents: dto.consents ?? null,
    requiredDocuments: dto.requiredDocuments.map((document) => ({
      type: document.type === 'TERMS' ? 'terms' : 'privacy',
      version: document.version,
      url: document.url,
    })),
    canSubmit: dto.canSubmit,
    step: nextStep(dto),
  };
}

/**
 * Turns an optional text field into its wire value.
 *
 * @param value - Text as typed.
 * @returns The trimmed text, or `null` when empty.
 */
function optional(value: string): string | null {
  return value.trim() || null;
}

/**
 * Writes the form's personal details in wire format: trimmed, tax id normalized, empty optional
 * parts as `null`.
 *
 * @param form - Personal details as edited.
 * @returns The request body of `PUT /onboarding/personal-details`.
 */
export function toPersonalDetailsDto(form: PersonalDetailsForm): Schemas['PersonalDetails'] {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    dateOfBirth: form.dateOfBirth,
    nationality: form.nationality,
    taxId: normalizeTaxId(form.taxId),
    address: {
      line1: form.address.line1.trim(),
      line2: optional(form.address.line2),
      city: form.address.city.trim(),
      postalCode: form.address.postalCode.trim(),
      region: optional(form.address.region),
      country: form.address.country,
    },
  };
}
