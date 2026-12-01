import { formatClabe, isValidClabe, isValidCurp } from '@ab/shared/util';
import type { MarketStrategy } from './market';

/**
 * Mexico: peso accounts identified by CLABE, transfers through SPEI (instant, Banxico).
 */
export const MEXICO: MarketStrategy = {
  code: 'MX',
  name: $localize`:@@market.mx.name:Mexico`,
  currency: 'MXN',
  defaultLocale: 'es-MX',
  accountIdentifier: {
    kind: 'clabe',
    label: 'CLABE',
    example: '032 180 00011835971 9',
    isValid: isValidClabe,
    normalize: (value) => value.replaceAll(/\s/g, ''),
    format: formatClabe,
  },
  taxId: { label: 'CURP', isValid: isValidCurp },
  regionLabel: $localize`:@@market.mx.region:State`,
  paymentRails: [{ id: 'spei', name: 'SPEI', instant: true }],
  verifiesPayee: false,
};
