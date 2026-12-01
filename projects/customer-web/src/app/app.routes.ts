import type { Routes } from '@angular/router';
import { activeCustomerGuard, authGuard, onboardingCustomerGuard } from '@ab/shared/auth';
import { provideIcons } from '@ab/shared/ui';
import { PaymentAccounts } from '@ab/feature/payments';
import { LogOut, Moon, Sun } from 'lucide';
import { AccountsPaymentAccounts } from './integration/accounts-payment-accounts';

/**
 * Top-level routes of the customer banking application.
 *
 * Public pages are loaded lazily on their own; everything else requires a session
 * (`authGuard`) and renders inside the application shell. Customers who have not finished
 * onboarding only reach `/onboarding` (minimal shell); active customers reach the bank.
 */
export const routes: Routes = [
  {
    path: 'sign-in',
    title: $localize`:@@route.signIn:Sign in · AlinedBank`,
    loadComponent: () => import('./pages/sign-in/sign-in-page').then((m) => m.SignInPage),
  },
  {
    path: 'onboarding',
    canMatch: [authGuard, onboardingCustomerGuard],
    providers: [provideIcons({ LogOut, Moon, Sun })],
    data: { minimal: true },
    loadComponent: () => import('./shell/app-shell').then((m) => m.AppShell),
    loadChildren: () => import('@ab/feature/onboarding').then((m) => m.ONBOARDING_ROUTES),
  },
  {
    path: '',
    canMatch: [authGuard, activeCustomerGuard],
    providers: [provideIcons({ LogOut, Moon, Sun })],
    loadComponent: () => import('./shell/app-shell').then((m) => m.AppShell),
    children: [
      {
        path: '',
        title: $localize`:@@route.home:Home · AlinedBank`,
        loadComponent: () =>
          import('./pages/dashboard/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: 'accounts',
        loadChildren: () => import('@ab/feature/accounts').then((m) => m.ACCOUNTS_ROUTES),
      },
      {
        path: 'payments',
        providers: [{ provide: PaymentAccounts, useClass: AccountsPaymentAccounts }],
        loadChildren: () => import('@ab/feature/payments').then((m) => m.PAYMENTS_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
