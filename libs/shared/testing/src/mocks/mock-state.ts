import type { ApiComponents } from '@ab/shared/data-access';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** Onboarding progress of the mock customer. */
export interface MockOnboarding {
  /** Saved personal details. */
  personalDetails: Schemas['PersonalDetails'] | null;
  /** Identity verification status. */
  identityVerification: Schemas['IdentityVerificationStatus'];
  /** When verification started, epoch milliseconds. */
  verificationStartedAt: number | null;
  /** Recorded consents. */
  consents: Schemas['Consents'] | null;
  /** When the application was submitted, epoch milliseconds. */
  submittedAt: number | null;
}

/** The signed-in mock customer. */
export interface MockCustomer {
  /** `demo`: Ana, active with accounts; `new`: a freshly registered customer. */
  kind: 'demo' | 'new';
  /** Relationship state. */
  status: Schemas['CustomerStatus'];
  /** Onboarding progress (new customers). */
  onboarding: MockOnboarding;
}

/** Session storage key of the mock customer; absent when signed out. */
const CUSTOMER_KEY = 'ab.mock.customer';

/** Fallback when there is no session storage. */
let fallback: MockCustomer | null = null;

/**
 * Session storage of the page, when there is one.
 *
 * @returns The storage, or `undefined` outside a browser.
 */
function storage(): Storage | undefined {
  return typeof sessionStorage === 'undefined' ? undefined : sessionStorage;
}

/**
 * Persists the mock customer.
 *
 * @param customer - Customer to store, or `null` when signed out.
 */
function write(customer: MockCustomer | null): void {
  fallback = customer;
  const store = storage();
  if (customer) {
    store?.setItem(CUSTOMER_KEY, JSON.stringify(customer));
  } else {
    store?.removeItem(CUSTOMER_KEY);
  }
}

/** Onboarding of a customer who has just registered. */
const EMPTY_ONBOARDING: MockOnboarding = {
  personalDetails: null,
  identityVerification: 'NOT_STARTED',
  verificationStartedAt: null,
  consents: null,
  submittedAt: null,
};

/**
 * Sign-in state of the mock API, kept per browser tab so a reload keeps the customer signed in,
 * like a real session cookie would.
 */
export const mockSession = {
  /**
   * The signed-in customer.
   *
   * @returns The customer, or `null` when signed out.
   */
  customer(): MockCustomer | null {
    const raw = storage()?.getItem(CUSTOMER_KEY);
    return raw ? (JSON.parse(raw) as MockCustomer) : storage() ? null : fallback;
  },
  /**
   * Whether a customer is signed in.
   *
   * @returns The mock sign-in state.
   */
  isSignedIn(): boolean {
    return mockSession.customer() !== null;
  },
  /** Signs the demo customer (Ana, active) in. */
  signIn(): void {
    write({ kind: 'demo', status: 'ACTIVE', onboarding: { ...EMPTY_ONBOARDING } });
  },
  /** Registers and signs in a new customer who must complete onboarding. */
  register(): void {
    write({ kind: 'new', status: 'PENDING_KYC', onboarding: { ...EMPTY_ONBOARDING } });
  },
  /**
   * Changes the signed-in customer.
   *
   * @param change - Mutates the customer in place.
   */
  update(change: (customer: MockCustomer) => void): void {
    const customer = mockSession.customer();
    if (customer) {
      change(customer);
      write(customer);
    }
  },
  /** Signs out. */
  signOut(): void {
    write(null);
  },
};
