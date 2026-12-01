import type { ApiComponents } from '@ab/shared/data-access';
import { toOnboarding, toPersonalDetailsDto } from './onboarding-adapters';

describe('onboarding adapters', () => {
  it('maps the onboarding state and derives the next step', () => {
    const state = toOnboarding({
      status: 'PENDING_KYC',
      personalDetails: null,
      identityVerification: 'NOT_STARTED',
      consents: null,
      requiredDocuments: [{ type: 'TERMS', version: '2026-11', url: '/legal/terms' }],
      canSubmit: false,
    });

    expect(state).toEqual({
      status: 'pending-kyc',
      personalDetails: null,
      identityVerification: 'not-started',
      consents: null,
      requiredDocuments: [{ type: 'terms', version: '2026-11', url: '/legal/terms' }],
      canSubmit: false,
      step: 'personal-details',
    });
  });

  it.each([
    [{ personalDetails: true }, 'identity'],
    [{ personalDetails: true, identity: 'IN_PROGRESS' }, 'identity'],
    [{ personalDetails: true, identity: 'APPROVED' }, 'consents'],
    [{ personalDetails: true, identity: 'MANUAL_REVIEW' }, 'consents'],
    [{ personalDetails: true, identity: 'APPROVED', consents: true }, 'review'],
    [{ status: 'UNDER_REVIEW' }, 'under-review'],
    [{ identity: 'REJECTED', personalDetails: true }, 'rejected'],
  ] as const)('goes to the right step for %o', (fixture, step) => {
    const dto: ApiComponents['schemas']['Onboarding'] = {
      status: 'status' in fixture ? fixture.status : 'PENDING_KYC',
      personalDetails:
        'personalDetails' in fixture
          ? {
              firstName: 'Ana',
              lastName: 'López',
              dateOfBirth: '1990-02-15',
              nationality: 'ES',
              taxId: '12345678Z',
              address: {
                line1: 'Calle Mayor 1',
                city: 'Madrid',
                postalCode: '28013',
                country: 'ES',
              },
            }
          : null,
      identityVerification: 'identity' in fixture ? fixture.identity : 'NOT_STARTED',
      consents:
        'consents' in fixture
          ? {
              termsVersion: '2026-11',
              privacyVersion: '2026-11',
              marketing: false,
              acceptedAt: '2026-12-01T10:00:00Z',
            }
          : null,
      requiredDocuments: [],
      canSubmit: false,
    };

    expect(toOnboarding(dto).step).toBe(step);
  });

  it('writes personal details in wire format, normalising the tax id', () => {
    expect(
      toPersonalDetailsDto({
        firstName: ' Ana ',
        lastName: 'López',
        dateOfBirth: '1990-02-15',
        nationality: 'ES',
        taxId: '12345678-z',
        address: {
          line1: 'Calle Mayor 1',
          line2: '',
          city: 'Madrid',
          postalCode: '28013',
          region: '',
          country: 'ES',
        },
      }),
    ).toEqual({
      firstName: 'Ana',
      lastName: 'López',
      dateOfBirth: '1990-02-15',
      nationality: 'ES',
      taxId: '12345678Z',
      address: {
        line1: 'Calle Mayor 1',
        line2: null,
        city: 'Madrid',
        postalCode: '28013',
        region: null,
        country: 'ES',
      },
    });
  });
});
