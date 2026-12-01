import { formatIban, isValidIban, isValidSpanishTaxId, normalizeIban } from '@ab/shared/util';
import type { MarketStrategy } from './market';

/**
 * Spain: euro accounts identified by IBAN, SEPA Instant first (mandatory in the euro area,
 * with Verification of Payee since 9 October 2025) and SEPA Credit Transfer.
 */
export const SPAIN: MarketStrategy = {
  code: 'ES',
  name: $localize`:@@market.es.name:Spain`,
  currency: 'EUR',
  defaultLocale: 'es-ES',
  accountIdentifier: {
    kind: 'iban',
    label: 'IBAN',
    example: 'ES91 2100 0418 4502 0005 1332',
    isValid: isValidIban,
    normalize: normalizeIban,
    format: formatIban,
  },
  taxId: { label: $localize`:@@market.es.taxId:DNI or NIE`, isValid: isValidSpanishTaxId },
  regionLabel: $localize`:@@market.es.region:Province`,
  paymentRails: [
    {
      id: 'sepa-instant',
      name: $localize`:@@market.rail.sepaInstant:Instant transfer`,
      instant: true,
    },
    {
      id: 'sepa-credit-transfer',
      name: $localize`:@@market.rail.sepaCreditTransfer:Standard transfer`,
      instant: false,
    },
  ],
  verifiesPayee: true,
};
