import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PENDING_RETURN_URL_KEY } from './auth-flow';
import { authGuard } from './auth-guard';
import type { SessionStatus } from './session-store';
import { SessionStore } from './session-store';

@Component({ template: 'private', changeDetection: ChangeDetectionStrategy.OnPush })
class PrivatePage {}

@Component({ template: 'sign in', changeDetection: ChangeDetectionStrategy.OnPush })
class SignInPage {}

function setup(statusAfterLoad: SessionStatus) {
  const status = signal<SessionStatus>('unknown');
  const store = {
    status,
    load: vi.fn<() => Promise<void>>(() => {
      status.set(statusAfterLoad);
      return Promise.resolve();
    }),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'sign-in', component: SignInPage },
        { path: 'accounts', canMatch: [authGuard], component: PrivatePage },
      ]),
      { provide: SessionStore, useValue: store },
    ],
  });
  return store;
}

describe('authGuard', () => {
  afterEach(() => sessionStorage.clear());

  it('returns to the page requested before the BFF sign-in round trip', async () => {
    setup('authenticated');
    sessionStorage.setItem(PENDING_RETURN_URL_KEY, '/accounts?tab=statements');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/accounts');

    expect(TestBed.inject(Router).url).toBe('/accounts?tab=statements');
    expect(sessionStorage.getItem(PENDING_RETURN_URL_KEY)).toBeNull();
  });

  it('ignores an unsafe pending return page', async () => {
    setup('authenticated');
    sessionStorage.setItem(PENDING_RETURN_URL_KEY, '//evil.example');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/accounts');

    expect(TestBed.inject(Router).url).toBe('/accounts');
  });

  it('loads the session and lets a signed-in customer in', async () => {
    const store = setup('authenticated');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/accounts');

    expect(store.load).toHaveBeenCalledOnce();
    expect(TestBed.inject(Router).url).toBe('/accounts');
  });

  it('sends anyone else to sign in, remembering where they were going', async () => {
    setup('anonymous');
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/accounts?tab=statements');

    expect(TestBed.inject(Router).url).toBe('/sign-in?returnUrl=%2Faccounts%3Ftab%3Dstatements');
  });
});
