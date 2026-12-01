import type { CanMatchFn } from '@angular/router';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { SessionStore } from './session-store';

/**
 * Lets signed-in customers into private routes and sends everyone else to the sign-in page,
 * remembering the requested URL. Checks the session with the API the first time.
 *
 * This is user experience only: the back-end authorizes every request.
 *
 * @param _route - Route being matched.
 * @param segments - URL segments being matched.
 * @returns `true`, or a redirect to `/sign-in?returnUrl=…`.
 */
export const authGuard: CanMatchFn = async (_route, segments) => {
  const store = inject(SessionStore);
  const router = inject(Router);
  if (store.status() === 'unknown') {
    await store.load();
  }
  if (store.status() === 'authenticated') {
    return true;
  }
  const requested = router.currentNavigation()?.extractedUrl.toString() ?? `/${segments.join('/')}`;
  return router.createUrlTree(['/sign-in'], { queryParams: { returnUrl: requested } });
};
