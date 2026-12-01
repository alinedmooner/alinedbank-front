import type { Routes } from '@angular/router';
import { authGuard } from '@ab/shared/auth';

/**
 * Top-level routes of the customer banking application.
 *
 * Public pages are loaded lazily; everything else requires a session (`authGuard`).
 */
export const routes: Routes = [
  {
    path: 'sign-in',
    title: $localize`:@@route.signIn:Sign in · AlinedBank`,
    loadComponent: () => import('./pages/sign-in/sign-in-page').then((m) => m.SignInPage),
  },
  {
    path: '',
    canMatch: [authGuard],
    title: $localize`:@@route.home:Home · AlinedBank`,
    loadComponent: () => import('./pages/home/home-page').then((m) => m.HomePage),
  },
  { path: '**', redirectTo: '' },
];
