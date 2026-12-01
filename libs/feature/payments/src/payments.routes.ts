import type { Routes } from '@angular/router';
import { provideIcons } from '@ab/shared/ui';
import { Fingerprint, Plus, Trash2 } from 'lucide';

/**
 * Routes of the payments feature, mounted lazily under `/payments` by the application, which
 * must provide the {@link PaymentAccounts} port.
 */
export const PAYMENTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideIcons({ Fingerprint, Plus, Trash2 })],
    children: [
      {
        path: '',
        title: $localize`:@@route.transfer:Send money · AlinedBank`,
        loadComponent: () => import('./feature/transfer-page').then((m) => m.TransferPage),
      },
      {
        path: 'beneficiaries',
        title: $localize`:@@route.payees:Payees · AlinedBank`,
        loadComponent: () =>
          import('./feature/beneficiaries-page').then((m) => m.BeneficiariesPage),
      },
      {
        path: ':paymentId',
        title: $localize`:@@route.payment:Transfer · AlinedBank`,
        loadComponent: () =>
          import('./feature/payment-status-page').then((m) => m.PaymentStatusPage),
      },
    ],
  },
];
