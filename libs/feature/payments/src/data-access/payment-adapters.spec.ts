import type { ApiComponents } from '@ab/shared/data-access';
import {
  isFinalStatus,
  paymentStatusTone,
  toBeneficiary,
  toPayment,
  toPaymentInputDto,
} from './payment-adapters';

type Schemas = ApiComponents['schemas'];
const EUR = (amountMinor: number) => ({ amountMinor, currency: 'EUR' });

const PAYMENT: Schemas['Payment'] = {
  id: 'pay_1',
  status: 'PENDING_AUTHORISATION',
  debtorAccountId: 'acc_everyday',
  creditor: {
    name: 'Lucía Martín',
    identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
  },
  amount: EUR(2500),
  fee: EUR(0),
  rail: 'sepa-instant',
  internal: false,
  remittanceInformation: 'Cena',
  endToEndId: 'E2E-1',
  authorisation: {
    id: 'auth_1',
    methods: ['OTP', 'PASSKEY'],
    amount: EUR(2500),
    payeeName: 'Lucía Martín',
    otpDestination: '•••• 4321',
    passkeyChallenge: 'Y2hhbGxlbmdl',
    attemptsLeft: 3,
    expiresAt: '2026-12-01T10:05:00Z',
  },
  createdAt: '2026-12-01T10:00:00Z',
};

describe('payment adapters', () => {
  it('maps a payment waiting for authorisation, keeping the dynamic linking data', () => {
    const payment = toPayment(PAYMENT);

    expect(payment).toMatchObject({
      id: 'pay_1',
      status: 'pending-authorisation',
      creditorName: 'Lucía Martín',
      creditorIdentifier: 'ES12 0081 0200 2500 0123 4567',
      amount: EUR(2500),
      fee: EUR(0),
      internal: false,
      remittance: 'Cena',
      rejectionReason: null,
    });
    expect(payment.authorisation).toEqual({
      id: 'auth_1',
      methods: ['otp', 'passkey'],
      amount: EUR(2500),
      payeeName: 'Lucía Martín',
      otpDestination: '•••• 4321',
      passkeyChallenge: 'Y2hhbGxlbmdl',
      attemptsLeft: 3,
      expiresAt: '2026-12-01T10:05:00Z',
    });
  });

  it('maps a settled payment without authorisation', () => {
    const { fee: _fee, ...withoutFee } = PAYMENT;
    const payment = toPayment({ ...withoutFee, status: 'SETTLED', authorisation: null });

    expect(payment.status).toBe('settled');
    expect(payment.authorisation).toBeNull();
    expect(payment.fee).toBeNull();
  });

  it('knows which statuses are final and how to show them', () => {
    expect(
      ['settled', 'rejected', 'returned', 'cancelled'].every((status) =>
        isFinalStatus(status as never),
      ),
    ).toBe(true);
    expect(isFinalStatus('submitted')).toBe(false);
    expect(paymentStatusTone('settled')).toBe('success');
    expect(paymentStatusTone('rejected')).toBe('danger');
    expect(paymentStatusTone('submitted')).toBe('warning');
  });

  it('writes a payment request in wire format', () => {
    expect(
      toPaymentInputDto({
        debtorAccountId: 'acc_everyday',
        creditorName: ' Lucía Martín ',
        creditorIdentifier: { kind: 'iban', value: 'es12 0081 0200 2500 0123 4567' },
        beneficiaryId: null,
        amount: EUR(2500),
        rail: 'sepa-instant',
        remittance: '',
        payeeVerification: 'close-match',
      }),
    ).toEqual({
      debtorAccountId: 'acc_everyday',
      creditor: {
        name: 'Lucía Martín',
        identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
      },
      beneficiaryId: null,
      amount: EUR(2500),
      rail: 'sepa-instant',
      remittanceInformation: null,
      payeeVerification: 'CLOSE_MATCH',
    });
  });

  it('maps a beneficiary', () => {
    expect(
      toBeneficiary({
        id: 'ben_1',
        name: 'Lucía Martín',
        identifier: { kind: 'IBAN', value: 'ES1200810200250001234567' },
        verifiedName: 'Lucía Martín Ruiz',
      }),
    ).toEqual({
      id: 'ben_1',
      name: 'Lucía Martín',
      identifier: {
        kind: 'iban',
        value: 'ES1200810200250001234567',
        display: 'ES12 0081 0200 2500 0123 4567',
      },
      verifiedName: 'Lucía Martín Ruiz',
    });
  });
});
