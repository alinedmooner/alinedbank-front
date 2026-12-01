import type { ApiComponents } from '@ab/shared/data-access';

/** Session as the API returns it. */
export type SessionDto = ApiComponents['schemas']['Session'];

/** Market code as the API returns it. */
export type SessionMarket = ApiComponents['schemas']['MarketCode'];

/** The signed-in customer and session settings, as the front-end uses them. */
export interface Session {
  /** Opaque customer identifier. */
  readonly customerId: string;
  /** Name to greet the customer with. */
  readonly displayName: string;
  /** Market whose rules apply to the customer. */
  readonly market: SessionMarket;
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
    locale: dto.customer.locale,
    idleTimeoutMs: dto.idleTimeoutSeconds * 1000,
  };
}
