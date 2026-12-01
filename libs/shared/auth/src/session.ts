import type { ApiComponents } from '@ab/shared/data-access';

/** Session as the API returns it. */
export type SessionDto = ApiComponents['schemas']['Session'];

/** Market code as the API returns it. */
export type SessionMarket = ApiComponents['schemas']['MarketCode'];

/**
 * Relationship state of the customer: `pending-kyc` (onboarding not submitted),
 * `under-review` (KYC decision pending), `active`, `restricted` (can see, cannot move money),
 * `closed`.
 */
export type CustomerStatus = 'pending-kyc' | 'under-review' | 'active' | 'restricted' | 'closed';

/** Customer status values as the API sends them, mapped to the front-end ones. */
const CUSTOMER_STATUSES: Readonly<
  Record<ApiComponents['schemas']['CustomerStatus'], CustomerStatus>
> = {
  PENDING_KYC: 'pending-kyc',
  UNDER_REVIEW: 'under-review',
  ACTIVE: 'active',
  RESTRICTED: 'restricted',
  CLOSED: 'closed',
};

/**
 * Maps an API customer status.
 *
 * @param status - Status from the API.
 * @returns The front-end status.
 */
export function toCustomerStatus(
  status: ApiComponents['schemas']['CustomerStatus'],
): CustomerStatus {
  return CUSTOMER_STATUSES[status];
}

/** The signed-in customer and session settings, as the front-end uses them. */
export interface Session {
  /** Opaque customer identifier. */
  readonly customerId: string;
  /** Name to greet the customer with. */
  readonly displayName: string;
  /** Market whose rules apply to the customer. */
  readonly market: SessionMarket;
  /** Relationship state of the customer. */
  readonly status: CustomerStatus;
  /** Preferred locale. */
  readonly locale: string;
  /** Inactivity, in milliseconds, after which the customer is signed out. */
  readonly idleTimeoutMs: number;
}

/**
 * Maps the API session to the front-end model.
 *
 * @param dto - Session returned by `GET /session`.
 * @returns The session model.
 * @pattern Adapter.
 */
export function toSession(dto: SessionDto): Session {
  return {
    customerId: dto.customer.id,
    displayName: dto.customer.displayName,
    market: dto.customer.market,
    status: toCustomerStatus(dto.customer.status),
    locale: dto.customer.locale,
    idleTimeoutMs: dto.idleTimeoutSeconds * 1000,
  };
}
