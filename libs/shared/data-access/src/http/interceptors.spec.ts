import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { ApiError } from './api-error';
import {
  IDEMPOTENCY_KEY,
  idempotencyKeyInterceptor,
  newIdempotencyKey,
} from './idempotency-key-interceptor';
import { problemDetailsInterceptor } from './problem-details-interceptor';
import { traceparentInterceptor } from './traceparent-interceptor';

const TRACEPARENT = /^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/;

function setup() {
  TestBed.configureTestingModule({
    providers: [
      { provide: API_BASE_URL, useValue: '/api/v1' },
      provideHttpClient(
        withInterceptors([
          traceparentInterceptor,
          idempotencyKeyInterceptor,
          problemDetailsInterceptor,
        ]),
      ),
      provideHttpClientTesting(),
    ],
  });
  return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
}

describe('traceparentInterceptor', () => {
  it('adds a fresh W3C traceparent to every API request', () => {
    const { http, backend } = setup();

    http.get('/api/v1/accounts').subscribe();
    http.get('/api/v1/accounts').subscribe();
    const [first, second] = backend.match('/api/v1/accounts');

    expect(first?.request.headers.get('traceparent')).toMatch(TRACEPARENT);
    expect(second?.request.headers.get('traceparent')).toMatch(TRACEPARENT);
    expect(first?.request.headers.get('traceparent')).not.toBe(
      second?.request.headers.get('traceparent'),
    );
  });

  it('does not leak headers to other origins', () => {
    const { http, backend } = setup();

    http.get('https://cdn.example.com/rates.json').subscribe();

    expect(
      backend.expectOne('https://cdn.example.com/rates.json').request.headers.has('traceparent'),
    ).toBe(false);
  });
});

describe('idempotencyKeyInterceptor', () => {
  it('sends the key chosen for the user intent', () => {
    const { http, backend } = setup();
    const key = newIdempotencyKey();

    http
      .post('/api/v1/payments', {}, { context: new HttpContext().set(IDEMPOTENCY_KEY, key) })
      .subscribe();

    expect(backend.expectOne('/api/v1/payments').request.headers.get('Idempotency-Key')).toBe(key);
  });

  it('sends no key when none was chosen', () => {
    const { http, backend } = setup();

    http.post('/api/v1/beneficiaries', {}).subscribe();

    expect(backend.expectOne('/api/v1/beneficiaries').request.headers.has('Idempotency-Key')).toBe(
      false,
    );
  });

  it('creates random UUID v4 keys', () => {
    const key = newIdempotencyKey();

    expect(key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(newIdempotencyKey()).not.toBe(key);
  });
});

describe('problemDetailsInterceptor', () => {
  it('turns API failures into ApiError', async () => {
    const { http, backend } = setup();
    const response = firstValueFrom(http.get('/api/v1/accounts/1'));

    backend.expectOne('/api/v1/accounts/1').flush(
      { title: 'Account not found.', status: 404, code: 'account_not_found' },
      {
        status: 404,
        statusText: 'Not Found',
        headers: { 'Content-Type': 'application/problem+json' },
      },
    );

    const error = await response.catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('account_not_found');
  });
});
