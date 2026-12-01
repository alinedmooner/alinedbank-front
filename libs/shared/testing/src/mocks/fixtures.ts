import type { ApiComponents } from '@ab/shared/data-access';

/** The demo customer's session returned by the mock API. */
export const DEMO_SESSION: ApiComponents['schemas']['Session'] = {
  customer: {
    id: 'cus_01JD4Y2M8T9N',
    displayName: 'Ana',
    market: 'ES',
    status: 'ACTIVE',
    locale: 'es-ES',
  },
  idleTimeoutSeconds: 300,
};
