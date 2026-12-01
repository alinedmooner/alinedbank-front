import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpContextToken } from '@angular/common/http';
import { isApiRequest } from './api-config';

/**
 * Idempotency key of a request that moves money. Set it in the request context with a key
 * created once per user intent ({@link newIdempotencyKey}), and reuse the same key when the
 * request is retried, so the server executes it at most once.
 */
export const IDEMPOTENCY_KEY = new HttpContextToken<string | null>(() => null);

/**
 * Creates an idempotency key for one user intent, such as confirming one transfer.
 *
 * @returns A random UUID v4.
 */
export function newIdempotencyKey(): string {
  return crypto.randomUUID();
}

/**
 * Sends the {@link IDEMPOTENCY_KEY} of the request context as the `Idempotency-Key` header on
 * API requests.
 *
 * @param request - Outgoing request.
 * @param next - Next handler in the chain.
 * @returns The response stream.
 * @pattern Chain of responsibility (functional HTTP interceptor).
 */
export const idempotencyKeyInterceptor: HttpInterceptorFn = (request, next) => {
  const key = request.context.get(IDEMPOTENCY_KEY);
  return key && isApiRequest(request.url)
    ? next(request.clone({ setHeaders: { 'Idempotency-Key': key } }))
    : next(request);
};
