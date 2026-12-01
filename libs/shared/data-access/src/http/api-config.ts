import { InjectionToken, inject } from '@angular/core';

/**
 * Base URL of the bank API. The browser talks only to the same-origin BFF, so this is a path,
 * not an absolute URL. Defaults to `/api/v1`.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api/v1',
});

/**
 * Whether a request URL targets the bank API, so cross-cutting headers are never sent to other
 * origins. Must run in an injection context.
 *
 * @param url - URL of the outgoing request.
 * @returns `true` when the URL starts with {@link API_BASE_URL}.
 */
export function isApiRequest(url: string): boolean {
  const base = inject(API_BASE_URL);
  return url === base || url.startsWith(`${base}/`) || url.startsWith(`${base}?`);
}
