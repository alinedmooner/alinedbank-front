import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { SessionStatus } from '@ab/shared/auth';
import { SessionStore } from '@ab/shared/auth';
import { ApiError } from '@ab/shared/data-access';
import type { ConsentsChoice, OnboardingState, PersonalDetailsForm } from './onboarding';
import { OnboardingApi } from './onboarding-api';
import { OnboardingStore } from './onboarding-store';

const BASE: OnboardingState = {
  status: 'pending-kyc',
  personalDetails: null,
  identityVerification: 'not-started',
  consents: null,
  requiredDocuments: [],
  canSubmit: false,
  step: 'personal-details',
};

const DETAILS: PersonalDetailsForm = {
  firstName: 'Ana',
  lastName: 'López',
  dateOfBirth: '1990-02-15',
  nationality: 'ES',
  taxId: '12345678Z',
  address: {
    line1: 'Calle Mayor 1',
    line2: '',
    city: 'Madrid',
    postalCode: '28013',
    region: '',
    country: 'ES',
  },
};

function setup() {
  const api = {
    get: vi.fn<() => Promise<OnboardingState>>(() => Promise.resolve(BASE)),
    savePersonalDetails: vi.fn<(details: PersonalDetailsForm) => Promise<OnboardingState>>(() =>
      Promise.resolve({ ...BASE, step: 'identity' }),
    ),
    startIdentityVerification: vi.fn<() => Promise<{ id: string; providerUrl: string | null }>>(
      () => Promise.resolve({ id: 'idv_1', providerUrl: null }),
    ),
    saveConsents: vi.fn<(choice: ConsentsChoice) => Promise<OnboardingState>>(() =>
      Promise.resolve({ ...BASE, canSubmit: true, step: 'review' }),
    ),
    submit: vi.fn<() => Promise<OnboardingState>>(() =>
      Promise.resolve({ ...BASE, status: 'under-review', step: 'under-review' }),
    ),
  };
  const status = signal<SessionStatus>('authenticated');
  const session = { status, load: vi.fn<() => Promise<void>>(() => Promise.resolve()) };
  TestBed.configureTestingModule({
    providers: [
      { provide: OnboardingApi, useValue: api },
      { provide: SessionStore, useValue: session },
    ],
  });
  return { store: TestBed.inject(OnboardingStore), api, session, status };
}

describe('OnboardingStore', () => {
  it('loads the state and exposes the current step', async () => {
    const { store } = setup();

    await store.load();

    expect(store.step()).toBe('personal-details');
    expect(store.busy()).toBe(false);
  });

  it('saves personal details and moves on', async () => {
    const { store, api } = setup();

    const saved = await store.savePersonalDetails(DETAILS);

    expect(saved).toBe(true);
    expect(api.savePersonalDetails).toHaveBeenCalledWith(DETAILS);
    expect(store.step()).toBe('identity');
  });

  it('keeps a validation error for the form and stays on the step', async () => {
    const { store, api } = setup();
    await store.load();
    const failure = new ApiError('problem', 422, {
      title: 'Check the highlighted fields.',
      status: 422,
      errors: [{ field: 'taxId', code: 'invalid_tax_id', message: 'Enter a valid DNI or NIE.' }],
    });
    api.savePersonalDetails.mockRejectedValueOnce(failure);

    const saved = await store.savePersonalDetails(DETAILS);

    expect(saved).toBe(false);
    expect(store.error()).toBe(failure);
    expect(store.step()).toBe('personal-details');
  });

  it('starts identity verification and returns where to complete it', async () => {
    const { store } = setup();

    expect(await store.startIdentityVerification()).toEqual({ id: 'idv_1', providerUrl: null });
  });

  it('records consents, submits, and refreshes the session once decided', async () => {
    const { store, api, session } = setup();

    await store.saveConsents({
      termsVersion: '2026-11',
      privacyVersion: '2026-11',
      marketing: false,
    });
    expect(store.canSubmit()).toBe(true);
    await store.submit();
    expect(store.step()).toBe('under-review');

    api.get.mockResolvedValueOnce({ ...BASE, status: 'active', step: 'done' });
    await store.load();

    expect(session.load).toHaveBeenCalled();
  });

  it('refreshes the session before announcing that onboarding is done', async () => {
    const { store, api, session } = setup();
    const stepWhenSessionLoaded: (string | null)[] = [];
    session.load.mockImplementation(() => {
      stepWhenSessionLoaded.push(store.step());
      return Promise.resolve();
    });
    api.get.mockResolvedValueOnce({ ...BASE, status: 'active', step: 'done' });

    await store.load();

    expect(stepWhenSessionLoaded).toEqual([null]);
    expect(store.step()).toBe('done');
  });

  it('forgets everything when the session ends', async () => {
    const { store, status } = setup();
    await store.load();

    status.set('anonymous');
    TestBed.tick();

    expect(store.onboarding()).toBeNull();
  });
});
