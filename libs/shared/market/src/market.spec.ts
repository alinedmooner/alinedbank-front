import { TestBed } from '@angular/core/testing';
import { MARKET, MARKETS, marketFor, provideMarket } from './market';
import { MEXICO } from './mexico';
import { SPAIN } from './spain';

describe('Spain', () => {
  it('banks in euros with IBANs, for Spanish speakers in Spain', () => {
    expect(SPAIN.code).toBe('ES');
    expect(SPAIN.currency).toBe('EUR');
    expect(SPAIN.defaultLocale).toBe('es-ES');
    expect(SPAIN.accountIdentifier.kind).toBe('iban');
  });

  it('validates and formats IBANs, not CLABEs', () => {
    const { accountIdentifier } = SPAIN;

    expect(accountIdentifier.isValid('ES91 2100 0418 4502 0005 1332')).toBe(true);
    expect(accountIdentifier.isValid('DE89 3704 0044 0532 0130 00')).toBe(true);
    expect(accountIdentifier.isValid('032180000118359719')).toBe(false);
    expect(accountIdentifier.format('ES9121000418450200051332')).toBe(
      'ES91 2100 0418 4502 0005 1332',
    );
    expect(accountIdentifier.normalize('es91 2100 0418 4502 0005 1332')).toBe(
      'ES9121000418450200051332',
    );
  });

  it('identifies people by DNI or NIE', () => {
    expect(SPAIN.taxId.label).toBe('DNI or NIE');
    expect(SPAIN.taxId.isValid('12345678Z')).toBe(true);
    expect(SPAIN.taxId.isValid('GODE561231HDFRRN00')).toBe(false);
  });

  it('pays through SEPA rails and verifies the payee', () => {
    expect(SPAIN.paymentRails.map((rail) => rail.id)).toEqual([
      'sepa-instant',
      'sepa-credit-transfer',
    ]);
    expect(SPAIN.paymentRails.find((rail) => rail.id === 'sepa-instant')?.instant).toBe(true);
    expect(SPAIN.verifiesPayee).toBe(true);
  });
});

describe('Mexico', () => {
  it('banks in pesos with CLABEs, for Spanish speakers in Mexico', () => {
    expect(MEXICO.code).toBe('MX');
    expect(MEXICO.currency).toBe('MXN');
    expect(MEXICO.defaultLocale).toBe('es-MX');
    expect(MEXICO.accountIdentifier.kind).toBe('clabe');
  });

  it('validates and formats CLABEs, not IBANs', () => {
    const { accountIdentifier } = MEXICO;

    expect(accountIdentifier.isValid('032180000118359719')).toBe(true);
    expect(accountIdentifier.isValid('ES9121000418450200051332')).toBe(false);
    expect(accountIdentifier.format('032180000118359719')).toBe('032 180 00011835971 9');
    expect(accountIdentifier.normalize('032 180 00011835971 9')).toBe('032180000118359719');
  });

  it('identifies people by CURP', () => {
    expect(MEXICO.taxId.label).toBe('CURP');
    expect(MEXICO.taxId.isValid('GODE561231HDFRRN00')).toBe(true);
    expect(MEXICO.taxId.isValid('12345678Z')).toBe(false);
  });

  it('pays through SPEI without payee verification', () => {
    expect(MEXICO.paymentRails.map((rail) => rail.id)).toEqual(['spei']);
    expect(MEXICO.verifiesPayee).toBe(false);
  });
});

describe('market registry', () => {
  it('lists every supported market', () => {
    expect(MARKETS.map((market) => market.code)).toEqual(['ES', 'MX']);
  });

  it('finds a market by its code', () => {
    expect(marketFor('MX')).toBe(MEXICO);
    expect(() => marketFor('XX')).toThrow(/Unsupported market/);
  });

  it('provides the selected market to the application', () => {
    TestBed.configureTestingModule({ providers: [provideMarket('MX')] });

    expect(TestBed.inject(MARKET)).toBe(MEXICO);
  });

  it('defaults to Spain when no market is provided', () => {
    expect(TestBed.inject(MARKET)).toBe(SPAIN);
  });
});
