import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideApi } from '@ab/shared/data-access';
import { PaymentsApi } from './payments-api';

const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });
const PAYMENT = {
  id: 'pay_1',
  status: 'PENDING_AUTHORISATION',
  debtorAccountId: 'acc_1',
  creditor: { name: 'Lucía', identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' } },
  amount: EUR(100),
  rail: 'sepa-instant',
  createdAt: '2026-12-01T10:00:00Z',
};

function setup() {
  TestBed.configureTestingModule({ providers: [provideApi(), provideHttpClientTesting()] });
  return { api: TestBed.inject(PaymentsApi), backend: TestBed.inject(HttpTestingController) };
}

describe('PaymentsApi', () => {
  it('creates a payment with the idempotency key of the intent', async () => {
    const { api, backend } = setup();

    const created = api.create(
      {
        debtorAccountId: 'acc_1',
        creditorName: 'Lucía',
        creditorIdentifier: { kind: 'iban', value: 'ES1200810200250001234567' },
        beneficiaryId: null,
        amount: EUR(100),
        rail: 'sepa-instant',
        remittance: '',
        payeeVerification: null,
      },
      'key-1',
    );
    const request = backend.expectOne('/api/v1/payments');
    request.flush(PAYMENT, { status: 201, statusText: 'Created' });

    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Idempotency-Key')).toBe('key-1');
    expect((await created).status).toBe('pending-authorisation');
  });

  it('authorises with a one-time code, idempotently', async () => {
    const { api, backend } = setup();

    const authorised = api.authorise('pay_1', { method: 'otp', otp: '123456' }, 'key-2');
    const request = backend.expectOne('/api/v1/payments/pay_1/authorisation');
    request.flush({ ...PAYMENT, status: 'SUBMITTED' });

    expect(request.request.body).toEqual({ method: 'OTP', otp: '123456', passkeyAssertion: null });
    expect(request.request.headers.get('Idempotency-Key')).toBe('key-2');
    expect((await authorised).status).toBe('submitted');
  });

  it('reads a payment', async () => {
    const { api, backend } = setup();

    const payment = api.get('pay_1');
    backend.expectOne('/api/v1/payments/pay_1').flush({ ...PAYMENT, status: 'SETTLED' });

    expect((await payment).status).toBe('settled');
  });

  it('verifies a payee', async () => {
    const { api, backend } = setup();

    const result = api.verifyPayee(
      { kind: 'iban', value: 'ES12 0081 0200 2500 0123 4567' },
      'Lucía Martín',
    );
    const request = backend.expectOne('/api/v1/payee-verifications');
    request.flush({ result: 'CLOSE_MATCH', matchedName: 'Lucía Martín Ruiz' });

    expect(request.request.body).toEqual({
      identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
      name: 'Lucía Martín',
    });
    expect(await result).toEqual({ result: 'close-match', matchedName: 'Lucía Martín Ruiz' });
  });
});
