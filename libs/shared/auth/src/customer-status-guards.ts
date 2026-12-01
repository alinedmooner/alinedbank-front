import { inject } from '@angular/core';
import type { CanMatchFn } from '@angular/router';
import { Router } from '@angular/router';
import { SessionStore } from './session-store';

/**
 * Lets customers whose relationship is `active` or `restricted` into the banking area; sends
 * customers who have not finished onboarding to `/onboarding`, and closed relationships to the
 * sign-in page. Loads the session itself if needed, because `canMatch` guards run concurrently
 * with `authGuard`.
 *
 * @returns `true` or a redirect.
 */
export const activeCustomerGuard: CanMatchFn = async () => {
  const store = inject(SessionStore);
  const router = inject(Router);
  if (store.status() === 'unknown') {
    await store.load();
  }
  const status = store.session()?.status;
  if (status === undefined || status === 'active' || status === 'restricted') {
    return true;
  }
  return status === 'closed'
    ? router.parseUrl('/sign-in?reason=closed')
    : router.parseUrl('/onboarding');
};

/**
 * Lets customers who are onboarding (`pending-kyc` or `under-review`) into the onboarding pages
 * and sends everyone else home. Use after `authGuard`.
 *
 * @returns `true` or a redirect to `/`.
 */
export const onboardingCustomerGuard: CanMatchFn = async () => {
  const store = inject(SessionStore);
  const router = inject(Router);
  if (store.status() === 'unknown') {
    await store.load();
  }
  const status = store.session()?.status;
  return status === 'pending-kyc' || status === 'under-review' ? true : router.parseUrl('/');
};
