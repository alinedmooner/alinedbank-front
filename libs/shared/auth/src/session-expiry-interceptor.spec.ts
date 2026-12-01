import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { problemDetailsInterceptor } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import { sessionExpiryInterceptor } from './session-expiry-interceptor';
import { SessionStore } from './session-store';

function setup() {
  const store = { expire: vi.fn<(reason: string) => void>() };
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(withInterceptors([sessionExpiryInterceptor, problemDetailsInterceptor])),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: SessionStore, useValue: store },
    ],
  });
  const router = TestBed.inject(Router);
  return {
    store,
    navigate: vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true),
    http: TestBed.inject(HttpClient),
    backend: TestBed.inject(HttpTestingController),
  };
}

const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

describe('sessionExpiryInterceptor', () => {
  it('ends the session and asks the customer to sign in again on a 401', async () => {
    const { store, navigate, http, backend } = setup();
    const request = firstValueFrom(http.get('/api/v1/accounts')).catch(() => undefined);

    backend.expectOne('/api/v1/accounts').flush({ title: 'Signed out', status: 401 }, UNAUTHORIZED);
    await request;

    expect(store.expire).toHaveBeenCalledWith('expired');
    expect(navigate).toHaveBeenCalledWith('/sign-in?reason=expired');
  });

  it('leaves the session check itself alone', async () => {
    const { store, http, backend } = setup();
    const request = firstValueFrom(http.get('/api/v1/session')).catch(() => undefined);

    backend.expectOne('/api/v1/session').flush({ title: 'Signed out', status: 401 }, UNAUTHORIZED);
    await request;

    expect(store.expire).not.toHaveBeenCalled();
  });

  it('ignores other errors', async () => {
    const { store, http, backend } = setup();
    const request = firstValueFrom(http.get('/api/v1/accounts')).catch(() => undefined);

    backend
      .expectOne('/api/v1/accounts')
      .flush({ title: 'Forbidden', status: 403 }, { status: 403, statusText: 'Forbidden' });
    await request;

    expect(store.expire).not.toHaveBeenCalled();
  });
});
