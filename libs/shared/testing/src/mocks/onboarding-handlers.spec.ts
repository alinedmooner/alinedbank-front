import { setupServer } from 'msw/node';
import { mockSession } from './mock-state';
import { onboardingHandlers } from './onboarding-handlers';
import { SCENARIO_STORAGE_KEY } from './scenario';
import { sessionHandlers } from './session-handlers';

const server = setupServer(...sessionHandlers, ...onboardingHandlers);
const API = 'http://localhost/api/v1';
const json = async <T>(response: Promise<Response>): Promise<T> =>
  (await response).json() as Promise<T>;
const put = (path: string, body: unknown) =>
  fetch(`${API}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
const post = (path: string) => fetch(`${API}${path}`, { method: 'POST' });

const DETAILS = {
  firstName: 'Nuria',
  lastName: 'Gómez',
  dateOfBirth: '1995-05-20',
  nationality: 'ES',
  taxId: '48151623L',
  address: { line1: 'Calle Mayor 1', city: 'Madrid', postalCode: '28013', country: 'ES' },
};

interface State {
  status: string;
  identityVerification: string;
  canSubmit: boolean;
  requiredDocuments: { version: string }[];
}

describe('onboarding mock handlers', () => {
  beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await fetch('http://localhost/__mock/register', { method: 'POST' });
  });
  afterEach(() => {
    vi.useRealTimers();
    mockSession.signOut();
    sessionStorage.removeItem(SCENARIO_STORAGE_KEY);
  });
  afterAll(() => server.close());

  it('registers a new customer who must complete onboarding', async () => {
    const session = await json<{ customer: { status: string } }>(fetch(`${API}/session`));
    const state = await json<State>(fetch(`${API}/onboarding`));

    expect(session.customer.status).toBe('PENDING_KYC');
    expect(state.identityVerification).toBe('NOT_STARTED');
    expect(state.canSubmit).toBe(false);
  });

  it('rejects an invalid tax id and an under-age applicant with field errors', async () => {
    const badId = await put('/onboarding/personal-details', { ...DETAILS, taxId: '48151623A' });
    const young = await put('/onboarding/personal-details', {
      ...DETAILS,
      dateOfBirth: '2015-01-01',
    });

    expect(badId.status).toBe(422);
    expect((await badId.json()) as unknown).toMatchObject({
      errors: [{ field: 'taxId', code: 'invalid_tax_id' }],
    });
    expect((await young.json()) as unknown).toMatchObject({
      errors: [{ field: 'dateOfBirth', code: 'underage' }],
    });
  });

  it('completes the journey: details, verification, consents, submit, activation', async () => {
    await put('/onboarding/personal-details', DETAILS);
    await post('/onboarding/identity-verification');
    vi.setSystemTime(Date.now() + 4000);
    const verified = await json<State>(fetch(`${API}/onboarding`));
    expect(verified.identityVerification).toBe('APPROVED');

    const version = verified.requiredDocuments[0]?.version;
    const consented = await json<State>(
      put('/onboarding/consents', {
        termsVersion: version,
        privacyVersion: version,
        marketing: false,
      }),
    );
    expect(consented.canSubmit).toBe(true);

    const submitted = await json<State>(post('/onboarding/submit'));
    expect(submitted.status).toBe('UNDER_REVIEW');

    vi.setSystemTime(Date.now() + 6000);
    expect((await json<State>(fetch(`${API}/onboarding`))).status).toBe('ACTIVE');
    expect(
      (await json<{ customer: { status: string } }>(fetch(`${API}/session`))).customer.status,
    ).toBe('ACTIVE');
  });

  it('rejects the identity check in the kyc-rejected scenario', async () => {
    sessionStorage.setItem(SCENARIO_STORAGE_KEY, 'kyc-rejected');
    await put('/onboarding/personal-details', DETAILS);
    await post('/onboarding/identity-verification');
    vi.setSystemTime(Date.now() + 4000);

    expect((await json<State>(fetch(`${API}/onboarding`))).identityVerification).toBe('REJECTED');
  });

  it('refuses to submit an incomplete application', async () => {
    expect((await post('/onboarding/submit')).status).toBe(409);
  });
});
