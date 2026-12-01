import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MARKET, SPAIN } from '@ab/shared/market';
import type { OnboardingState, OnboardingStep } from '../data-access/onboarding';
import { OnboardingStore } from '../data-access/onboarding-store';
import { FRESH } from '../testing/fixtures';
import { OnboardingPage } from './onboarding-page';

function setup(step: OnboardingStep, overrides: Partial<OnboardingState> = {}) {
  vi.useFakeTimers();
  const onboarding = signal<OnboardingState | null>({ ...FRESH, ...overrides, step });
  const store = {
    onboarding,
    step: signal<OnboardingStep | null>(step),
    busy: signal(false),
    error: signal(null),
    canSubmit: signal(false),
    load: vi.fn<() => Promise<boolean>>(() => Promise.resolve(true)),
    savePersonalDetails: vi.fn<() => Promise<boolean>>(() => Promise.resolve(true)),
    startIdentityVerification: vi.fn<() => Promise<unknown>>(() =>
      Promise.resolve({ id: 'idv', providerUrl: null }),
    ),
    saveConsents: vi.fn<() => Promise<boolean>>(() => Promise.resolve(true)),
    submit: vi.fn<() => Promise<boolean>>(() => Promise.resolve(true)),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: OnboardingStore, useValue: store },
      { provide: MARKET, useValue: SPAIN },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  const fixture = TestBed.createComponent(OnboardingPage);
  TestBed.tick();
  return { fixture, root: fixture.nativeElement as HTMLElement, store, navigate };
}

describe('OnboardingPage', () => {
  afterEach(() => vi.useRealTimers());

  it('loads the state and shows progress through the four steps', () => {
    const { root, store } = setup('identity', { personalDetails: null });
    const steps = [...root.querySelectorAll('ol li')];

    expect(store.load).toHaveBeenCalled();
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Open your account');
    expect(steps.map((item) => item.textContent?.trim())).toEqual([
      'Your details',
      'Identity',
      'Agreements',
      'Review',
    ]);
    expect(steps[1]?.getAttribute('aria-current')).toBe('step');
  });

  it.each([
    ['personal-details', 'ab-personal-details-step'],
    ['identity', 'ab-identity-step'],
    ['consents', 'ab-consents-step'],
    ['review', 'ab-review-step'],
  ] as const)('shows the %s step', (step, selector) => {
    const { root } = setup(
      step,
      step === 'review' ? { personalDetails: FRESH.personalDetails } : {},
    );

    expect(root.querySelector(selector)).not.toBeNull();
  });

  it('checks again for a decision while the application is under review', async () => {
    const { root, store } = setup('under-review', { status: 'under-review' });
    store.load.mockClear();

    expect(root.querySelector('[role="status"]')?.textContent).toContain(
      'reviewing your application',
    );
    await vi.advanceTimersByTimeAsync(5000);

    expect(store.load).toHaveBeenCalledOnce();
  });

  it('opens the bank once the customer is active', () => {
    const { navigate } = setup('done', { status: 'active' });

    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('explains a rejection', () => {
    const { root } = setup('rejected');

    expect(root.querySelector('h2')?.textContent?.trim()).toBe('We could not verify your identity');
  });
});
