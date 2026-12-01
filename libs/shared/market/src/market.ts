import type { EnvironmentProviders } from '@angular/core';
import { InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { MEXICO } from './mexico';
import { SPAIN } from './spain';

/** ISO 3166 code of a market the bank operates in. */
export type MarketCode = 'ES' | 'MX';

/** Kind of domestic account number. */
export type AccountIdentifierKind = 'iban' | 'clabe';

/**
 * How a market identifies bank accounts: validation, normalization for the API and display
 * format. Validation is for user experience; the back-end validates again.
 */
export interface AccountIdentifierRules {
  /** Which identifier the market uses. */
  readonly kind: AccountIdentifierKind;
  /** Localized name of the identifier, used as field label ("IBAN", "CLABE"). */
  readonly label: string;
  /** Example shown as placeholder, in display format. */
  readonly example: string;
  /**
   * Whether a typed value is a valid identifier.
   *
   * @param value - Value as typed, spaces allowed.
   * @returns `true` when valid.
   */
  isValid(value: string): boolean;
  /**
   * Converts a typed value to the wire format.
   *
   * @param value - Value as typed.
   * @returns The compact form sent to the API.
   */
  normalize(value: string): string;
  /**
   * Formats a value for display.
   *
   * @param value - Value in any notation.
   * @returns The grouped display form.
   */
  format(value: string): string;
}

/** How a market identifies people for know-your-customer checks. */
export interface TaxIdRules {
  /** Localized name of the identifier, used as field label ("DNI or NIE", "CURP"). */
  readonly label: string;
  /**
   * Whether a typed value is a valid identifier.
   *
   * @param value - Value as typed.
   * @returns `true` when valid.
   */
  isValid(value: string): boolean;
}

/** A payment rail available in a market, as offered to the user when sending money. */
export interface PaymentRail {
  /** Stable identifier shared with the API, e.g. `sepa-instant`, `spei`. */
  readonly id: string;
  /** Localized name shown to the user. */
  readonly name: string;
  /** Whether the money arrives within seconds. */
  readonly instant: boolean;
}

/**
 * Everything that changes from one market to another.
 *
 * Feature code asks the injected market instead of branching on country codes, so a new market
 * is added by writing one more strategy.
 *
 * @pattern Strategy.
 */
export interface MarketStrategy {
  /** ISO 3166 country code. */
  readonly code: MarketCode;
  /** Localized country name. */
  readonly name: string;
  /** ISO 4217 currency of domestic accounts. */
  readonly currency: string;
  /** Locale used when the user has not chosen one. */
  readonly defaultLocale: string;
  /** Domestic account number rules. */
  readonly accountIdentifier: AccountIdentifierRules;
  /** Personal tax identifier rules. */
  readonly taxId: TaxIdRules;
  /** Localized label of the address region (province, state). */
  readonly regionLabel: string;
  /** Rails for outgoing transfers, preferred first. */
  readonly paymentRails: readonly PaymentRail[];
  /** Whether outgoing transfers check the payee name against the account (EU Verification of Payee). */
  readonly verifiesPayee: boolean;
}

/** Every supported market. */
export const MARKETS: readonly MarketStrategy[] = [SPAIN, MEXICO];

/**
 * Finds a supported market by code.
 *
 * @param code - ISO 3166 country code.
 * @returns The market strategy.
 * @throws Error when the market is not supported.
 */
export function marketFor(code: string): MarketStrategy {
  const market = MARKETS.find((candidate) => candidate.code === code);
  if (!market) {
    throw new Error(`Unsupported market: ${code}`);
  }
  return market;
}

/** The market the application runs in. Defaults to Spain. */
export const MARKET = new InjectionToken<MarketStrategy>('MARKET', {
  providedIn: 'root',
  factory: () => SPAIN,
});

/**
 * Selects the market the application runs in.
 *
 * @param code - ISO 3166 country code of a supported market.
 * @returns Environment providers for the {@link MARKET} token.
 * @pattern Provider factory selecting a strategy.
 */
export function provideMarket(code: MarketCode): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: MARKET, useValue: marketFor(code) }]);
}
