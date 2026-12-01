import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { isApiRequest } from './api-config';
import { toApiError } from './api-error';

/**
 * Converts failed API responses into {@link ApiError}, so features and stores only ever handle
 * one error type.
 *
 * @param request - Outgoing request.
 * @param next - Next handler in the chain.
 * @returns The response stream, erroring with an `ApiError`.
 * @pattern Chain of responsibility (functional HTTP interceptor).
 */
export const problemDetailsInterceptor: HttpInterceptorFn = (request, next) => {
  if (!isApiRequest(request.url)) {
    return next(request);
  }
  return next(request).pipe(
    catchError((error: unknown) =>
      throwError(() => (error instanceof HttpErrorResponse ? toApiError(error) : error)),
    ),
  );
};
