import type { Routes } from '@angular/router';
import { provideIcons } from '@ab/shared/ui';
import { Copy } from 'lucide';

/**
 * Routes of the accounts feature, mounted lazily under `/accounts` by the application.
 */
export const ACCOUNTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideIcons({ Copy })],
    children: [
      {
        path: '',
        title: $localize`:@@route.accounts:Accounts · AlinedBank`,
        loadComponent: () => import('./feature/accounts-page').then((m) => m.AccountsPage),
      },
      {
        path: ':accountId',
        title: $localize`:@@route.account:Account · AlinedBank`,
        loadComponent: () =>
          import('./feature/account-detail-page').then((m) => m.AccountDetailPage),
      },
    ],
  },
];
