import type { Beneficiary, Payment, PaymentDraft } from '../data-access/payment';

/** A saved payee. */
export const LUCIA: Beneficiary = {
  id: 'ben_lucia',
  name: 'Lucía Martín',
  identifier: {
    kind: 'iban',
    value: 'ES1200810200250001234567',
    display: 'ES12 0081 0200 2500 0123 4567',
  },
  verifiedName: 'Lucía Martín Ruiz',
};

/** A transfer of 25 € to Lucía. */
export const DRAFT: PaymentDraft = {
  debtorAccountId: 'acc_everyday',
  creditorName: 'Lucía Martín',
  creditorIdentifier: { kind: 'iban', value: 'ES1200810200250001234567' },
  beneficiaryId: 'ben_lucia',
  amount: { amountMinor: 2500, currency: 'EUR' },
  rail: 'sepa-instant',
  remittance: 'Cena',
  payeeVerification: null,
};

/**
 * Builds a payment for tests.
 *
 * @param overrides - Fields to change.
 * @returns A payment waiting for a one-time code unless overridden.
 */
export function payment(overrides: Partial<Payment> = {}): Payment {
  return {
    id: 'pay_1',
    status: 'pending-authorisation',
    debtorAccountId: 'acc_everyday',
    creditorName: 'Lucía Martín',
    creditorIdentifier: 'ES12 0081 0200 2500 0123 4567',
    amount: { amountMinor: 2500, currency: 'EUR' },
    fee: { amountMinor: 0, currency: 'EUR' },
    rail: 'sepa-instant',
    internal: false,
    remittance: 'Cena',
    endToEndId: 'E2E1',
    authorisation: {
      id: 'auth_1',
      methods: ['otp', 'passkey'],
      amount: { amountMinor: 2500, currency: 'EUR' },
      payeeName: 'Lucía Martín',
      otpDestination: '•••• 4321',
      passkeyChallenge: 'Y2hhbGxlbmdl',
      attemptsLeft: 3,
      expiresAt: '2026-12-01T10:05:00Z',
    },
    rejectionReason: null,
    createdAt: '2026-12-01T10:00:00Z',
    settledAt: null,
    ...overrides,
  };
}
