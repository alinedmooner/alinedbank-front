import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { activeCustomerGuard, onboardingCustomerGuard } from './customer-status-guards';
import type { CustomerStatus } from './session';
import type { SessionStatus } from './session-store';
import { SessionStore } from './session-store';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

async function navigate(
  status: CustomerStatus,
  url: string,
  sessionStatus: SessionStatus = 'authenticated',
): Promise<string> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'onboarding', canMatch: [onboardingCustomerGuard], component: Page },
        { path: 'sign-in', component: Page },
        { path: 'accounts', canMatch: [activeCustomerGuard], component: Page },
        { path: '', canMatch: [activeCustomerGuard], component: Page, pathMatch: 'full' },
      ]),
      {
        provide: SessionStore,
        useValue: {
          status: signal<SessionStatus>(sessionStatus),
          session: signal({ status }),
          load: vi.fn<() => Promise<void>>(() => Promise.resolve()),
        },
      },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  return TestBed.inject(Router).url;
}

describe('activeCustomerGuard', () => {
  it.each<CustomerStatus>(['active', 'restricted'])('lets %s customers bank', async (status) => {
    expect(await navigate(status, '/accounts')).toBe('/accounts');
  });

  it.each<CustomerStatus>(['pending-kyc', 'under-review'])(
    'sends %s customers to onboarding',
    async (status) => {
      expect(await navigate(status, '/accounts')).toBe('/onboarding');
    },
  );

  it('loads the session first when it is not known yet', async () => {
    expect(await navigate('pending-kyc', '/accounts', 'unknown')).toBe('/onboarding');
    expect(TestBed.inject(SessionStore).load).toHaveBeenCalled();
  });

  it('sends customers whose relationship ended to the sign-in page', async () => {
    expect(await navigate('closed', '/accounts')).toBe('/sign-in?reason=closed');
  });
});

describe('onboardingCustomerGuard', () => {
  it('lets customers who have not finished onboarding in', async () => {
    expect(await navigate('pending-kyc', '/onboarding')).toBe('/onboarding');
  });

  it('sends active customers home', async () => {
    expect(await navigate('active', '/onboarding')).toBe('/');
  });
});
