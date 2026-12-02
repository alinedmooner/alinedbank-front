import type { HttpInterceptorFn } from '@angular/common/http';
import type { EnvironmentProviders } from '@angular/core';
import { makeEnvironmentProviders } from '@angular/core';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
  withXsrfConfiguration,
} from '@angular/common/http';
import { API_BASE_URL } from './api-config';
import { idempotencyKeyInterceptor } from './idempotency-key-interceptor';
import { problemDetailsInterceptor } from './problem-details-interceptor';
import { traceparentInterceptor } from './traceparent-interceptor';

/** Options for {@link provideApi}. */
export interface ApiOptions {
  /** Base path of the API on the BFF; defaults to `/api/v1`. */
  readonly baseUrl?: string;
  /**
   * Interceptors from other libraries (for example session expiry), run first, before the
   * built-in chain turns failures into `ApiError`s on the way back.
   */
  readonly interceptors?: readonly HttpInterceptorFn[];
}

/**
 * Configures `HttpClient` for the bank API: the Fetch backend, the XSRF cookie/header pair the
 * BFF expects, and the interceptor chain (tracing, idempotency, problem details).
 *
 * The browser holds no tokens: the BFF authenticates it with an HttpOnly session cookie, which
 * same-origin requests send automatically.
 *
 * @param options - API base path and additional interceptors.
 * @returns Environment providers for the application configuration.
 * @pattern Provider factory.
 */
export function provideApi(options: ApiOptions = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: API_BASE_URL, useValue: options.baseUrl ?? '/api/v1' },
    provideHttpClient(
      withFetch(),
      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
      withInterceptors([
        ...(options.interceptors ?? []),
        traceparentInterceptor,
        idempotencyKeyInterceptor,
        problemDetailsInterceptor,
      ]),
    ),
  ]);
}
