import type { HttpInterceptorFn } from '@angular/common/http';
import { isApiRequest } from './api-config';

/**
 * Random lowercase hexadecimal string.
 *
 * @param bytes - Number of random bytes.
 * @returns Twice as many hexadecimal characters.
 */
function randomHex(bytes: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

/**
 * Creates a W3C Trace Context `traceparent` value for a new sampled trace.
 *
 * @returns `00-<32 hex trace id>-<16 hex span id>-01`.
 */
export function newTraceparent(): string {
  return `00-${randomHex(16)}-${randomHex(8)}-01`;
}

/**
 * Starts a trace for every API request, so a request can be followed from the browser through
 * the BFF to the back-end (OpenTelemetry). Requests to other origins are left untouched.
 *
 * @param request - Outgoing request.
 * @param next - Next handler in the chain.
 * @returns The response stream.
 * @pattern Chain of responsibility (functional HTTP interceptor).
 */
export const traceparentInterceptor: HttpInterceptorFn = (request, next) =>
  isApiRequest(request.url)
    ? next(request.clone({ setHeaders: { traceparent: newTraceparent() } }))
    : next(request);
