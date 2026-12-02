import { HttpClient, type HttpInterceptorFn } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from './api-config';
import { provideApi } from './provide-api';

function setup(baseUrl?: string) {
  TestBed.configureTestingModule({
    providers: [provideApi(baseUrl ? { baseUrl } : {}), provideHttpClientTesting()],
  });
  return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
}

describe('provideApi', () => {
  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('uses the same-origin BFF path by default', () => {
    setup();

    expect(TestBed.inject(API_BASE_URL)).toBe('/api/v1');
  });

  it('echoes the XSRF cookie on state-changing requests', () => {
    document.cookie = 'XSRF-TOKEN=abc123; path=/';
    const { http, backend } = setup();

    http.post('/api/v1/beneficiaries', {}).subscribe();

    expect(backend.expectOne('/api/v1/beneficiaries').request.headers.get('X-XSRF-TOKEN')).toBe(
      'abc123',
    );
  });

  it('runs the interceptors it is given', () => {
    const seen: string[] = [];
    const recording: HttpInterceptorFn = (request, next) => {
      seen.push(request.url);
      return next(request);
    };
    TestBed.configureTestingModule({
      providers: [provideApi({ interceptors: [recording] }), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);

    http.get('/api/v1/accounts').subscribe();
    backend.expectOne('/api/v1/accounts').flush({});

    expect(seen).toEqual(['/api/v1/accounts']);
  });

  it('registers the tracing interceptor', () => {
    const { http, backend } = setup('/bff/api');

    http.get('/bff/api/accounts').subscribe();

    expect(backend.expectOne('/bff/api/accounts').request.headers.has('traceparent')).toBe(true);
  });
});
