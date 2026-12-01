import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { API_BASE_URL, ApiError } from '@ab/shared/data-access';
import { catchError, throwError } from 'rxjs';
import { SessionStore } from './session-store';

/**
 * Ends the session and sends the customer to sign in again when the API answers 401 to any
 * request but the session check itself (whose 401 simply means "not signed in").
 *
 * Must run before the problem details interceptor, so it sees `ApiError`s.
 *
 * @param request - Outgoing request.
 * @param next - Next handler in the chain.
 * @returns The response stream, unchanged.
 * @pattern Chain of responsibility (functional HTTP interceptor).
 */
export const sessionExpiryInterceptor: HttpInterceptorFn = (request, next) => {
  const sessionUrl = `${inject(API_BASE_URL)}/session`;
  const store = inject(SessionStore);
  const router = inject(Router);
  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof ApiError && error.isUnauthorized && request.url !== sessionUrl) {
        store.expire('expired');
        void router.navigateByUrl('/sign-in?reason=expired');
      }
      return throwError(() => error);
    }),
  );
};
