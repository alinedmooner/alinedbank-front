import type { Routes } from '@angular/router';
import { authGuard } from '@ab/shared/auth';
import { provideIcons } from '@ab/shared/ui';
import { LogOut, Moon, Sun } from 'lucide';

/**
 * Top-level routes of the customer banking application.
 *
 * Public pages are loaded lazily on their own; everything else requires a session
 * (`authGuard`) and renders inside the application shell.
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
    ],
  },
  { path: '**', redirectTo: '' },
];
