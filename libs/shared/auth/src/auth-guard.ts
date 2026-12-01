import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import type { CanMatchFn, UrlTree } from '@angular/router';
import { Router } from '@angular/router';
import { PENDING_RETURN_URL_KEY } from './auth-flow';
import { safeReturnUrl } from './return-url';
import { SessionStore } from './session-store';

/**
 * Takes the page remembered before the BFF sign-in round trip, if any, and forgets it.
 *
 * @param storage - Session storage of the page, if any.
 * @param router - Router used to build the redirect.
 * @param requested - URL being navigated to.
 * @returns A redirect to the remembered page, or `null` when there is nothing to resume.
 */
function resumeAfterSignIn(
  storage: Storage | undefined,
  router: Router,
  requested: string,
): UrlTree | null {
  const pending = storage?.getItem(PENDING_RETURN_URL_KEY);
  if (!pending) {
    return null;
  }
  storage?.removeItem(PENDING_RETURN_URL_KEY);
  const target = safeReturnUrl(pending);
  return target === '/' || target === requested ? null : router.parseUrl(target);
}

/**
 * Lets signed-in customers into private routes and sends everyone else to the sign-in page,
 * remembering the requested URL. Checks the session with the API the first time. After the BFF
 * sign-in round trip, which lands on the application root, it resumes the page the customer
 * had asked for.
 *
 * This is user experience only: the back-end authorizes every request.
 *
 * @param _route - Route being matched.
 * @param segments - URL segments being matched.
 * @returns `true`, a redirect to the resumed page, or a redirect to `/sign-in?returnUrl=…`.
 */
export const authGuard: CanMatchFn = async (_route, segments) => {
  const store = inject(SessionStore);
  const router = inject(Router);
  const storage = inject(DOCUMENT).defaultView?.sessionStorage;
  if (store.status() === 'unknown') {
    await store.load();
  }
  const requested = router.currentNavigation()?.extractedUrl.toString() ?? `/${segments.join('/')}`;
  if (store.status() === 'authenticated') {
    return resumeAfterSignIn(storage, router, requested) ?? true;
  }
  return router.createUrlTree(['/sign-in'], { queryParams: { returnUrl: requested } });
};
