import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideApi } from '@ab/shared/data-access';
import { AuthFlow } from './auth-flow';
import { SessionStore } from './session-store';

const SESSION = {
  customer: { id: 'cus_1', displayName: 'Ana', market: 'ES', status: 'ACTIVE', locale: 'es-ES' },
  idleTimeoutSeconds: 300,
};

class FakeAuthFlow extends AuthFlow {
  readonly started: string[] = [];
  registered = 0;
  override register(): Promise<void> {
    this.registered++;
    return Promise.resolve();
  }
  signedOut = 0;
  override start(returnUrl: string): Promise<void> {
    this.started.push(returnUrl);
    return Promise.resolve();
  }
  override signOut(): Promise<void> {
    this.signedOut++;
    return Promise.resolve();
  }
}

function setup() {
  const flow = new FakeAuthFlow();
  TestBed.configureTestingModule({
    providers: [
      provideApi(),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: AuthFlow, useValue: flow },
    ],
  });
  return {
    store: TestBed.inject(SessionStore),
    backend: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
    flow,
  };
}

describe('SessionStore', () => {
  it('starts unknown until the session is loaded', () => {
    const { store } = setup();

    expect(store.status()).toBe('unknown');
    expect(store.isAuthenticated()).toBe(false);
  });

  it('loads an authenticated session', async () => {
    const { store, backend } = setup();

    const loading = store.load();
    backend.expectOne('/api/v1/session').flush(SESSION);
    await loading;

    expect(store.status()).toBe('authenticated');
    expect(store.isAuthenticated()).toBe(true);
    expect(store.session()?.displayName).toBe('Ana');
  });

  it('becomes anonymous when there is no session', async () => {
    const { store, backend } = setup();

    const loading = store.load();
    backend
      .expectOne('/api/v1/session')
      .flush({ title: 'Signed out', status: 401 }, { status: 401, statusText: 'Unauthorized' });
    await loading;

    expect(store.status()).toBe('anonymous');
    expect(store.session()).toBeNull();
  });

  it('shares one request between concurrent loads', async () => {
    const { store, backend } = setup();

    const first = store.load();
    const second = store.load();
    backend.expectOne('/api/v1/session').flush(SESSION);
    await Promise.all([first, second]);

    expect(store.status()).toBe('authenticated');
  });

  it('starts the sign-in flow, then returns to a safe page once signed in', async () => {
    const { store, backend, router, flow } = setup();
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const signingIn = store.signIn('//evil.example');
    await Promise.resolve();
    backend.expectOne('/api/v1/session').flush(SESSION);
    await signingIn;

    expect(flow.started).toEqual(['/']);
    expect(navigate).toHaveBeenCalledWith('/');
  });

  it('registers through the flow, then opens onboarding once signed in', async () => {
    const { store, backend, router, flow } = setup();
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const registering = store.register();
    await Promise.resolve();
    backend.expectOne('/api/v1/session').flush({
      ...SESSION,
      customer: { ...SESSION.customer, status: 'PENDING_KYC' },
    });
    await registering;

    expect(flow.registered).toBe(1);
    expect(store.session()?.status).toBe('pending-kyc');
    expect(navigate).toHaveBeenCalledWith('/onboarding');
  });

  it('signs out through the flow and records why the session ended', async () => {
    const { store, backend, flow } = setup();
    const loading = store.load();
    backend.expectOne('/api/v1/session').flush(SESSION);
    await loading;

    await store.signOut();

    expect(flow.signedOut).toBe(1);
    expect(store.status()).toBe('anonymous');
    expect(store.endReason()).toBe('signed-out');
  });

  it('expires the session when the API rejects it', async () => {
    const { store, backend } = setup();
    const loading = store.load();
    backend.expectOne('/api/v1/session').flush(SESSION);
    await loading;

    store.expire('expired');

    expect(store.status()).toBe('anonymous');
    expect(store.endReason()).toBe('expired');
  });
});
