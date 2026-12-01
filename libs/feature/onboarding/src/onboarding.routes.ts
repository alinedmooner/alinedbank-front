import type { Routes } from '@angular/router';

/**
 * Routes of the onboarding feature, mounted lazily under `/onboarding` by the application.
 */
export const ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    title: $localize`:@@route.onboarding:Open your account · AlinedBank`,
    loadComponent: () => import('./feature/onboarding-page').then((m) => m.OnboardingPage),
  },
];
