import type { ApiComponents } from '@ab/shared/data-access';
import type { BadgeTone } from '@ab/shared/ui';
import { formatClabe, formatIban, normalizeIban } from '@ab/shared/util';
import type {
  AuthorisationInput,
  Beneficiary,
  IdentifierDraft,
  Payment,
  PaymentDraft,
  PaymentIdentifier,
  PaymentStatus,
  PayeeVerification,
  PayeeVerificationResult,
} from './payment';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/** Statuses after which nothing else happens to a payment. */
const FINAL: ReadonlySet<PaymentStatus> = new Set(['settled', 'rejected', 'returned', 'cancelled']);

/** Verification results on the wire and in the front-end. */
const VERIFICATION: Readonly<
  Record<Schemas['PayeeVerification']['result'], PayeeVerificationResult>
> = {
  MATCH: 'match',
  CLOSE_MATCH: 'close-match',
  NO_MATCH: 'no-match',
  NOT_POSSIBLE: 'not-possible',
};

/**
 * Converts an upper snake case wire value to a kebab case front-end value.
 *
 * @param value - E.g. `PENDING_AUTHORISATION`.
 * @returns E.g. `pending-authorisation`.
 */
function kebab<T extends string>(value: string): T {
  return value.toLowerCase().replaceAll('_', '-') as T;
}

/**
 * Maps an API account identifier, adding its display form.
 *
 * @param dto - Identifier from the API.
 * @returns The identifier model.
 */
function toIdentifier(dto: Schemas['AccountIdentifier']): PaymentIdentifier {
  return dto.kind === 'IBAN'
    ? { kind: 'iban', value: dto.value, display: formatIban(dto.value) }
    : { kind: 'clabe', value: dto.value, display: formatClabe(dto.value) };
}

/**
 * Writes an identifier as typed in wire format.
 *
 * @param draft - Identifier as typed.
 * @returns The wire identifier (IBAN upper case without spaces, CLABE digits only).
 */
export function toIdentifierDto(draft: IdentifierDraft): Schemas['AccountIdentifier'] {
  return draft.kind === 'iban'
    ? { kind: 'IBAN', value: normalizeIban(draft.value) }
    : { kind: 'CLABE', value: draft.value.replaceAll(/\s/g, '') };
}

/**
 * Whether a payment can still change.
 *
 * @param status - Payment status.
 * @returns `true` for settled, rejected, returned and cancelled payments.
 */
export function isFinalStatus(status: PaymentStatus): boolean {
  return FINAL.has(status);
}

/**
 * Badge tone of a payment status.
 *
 * @param status - Payment status.
 * @returns Success when settled, danger when it failed, warning while in progress.
 */
export function paymentStatusTone(status: PaymentStatus): BadgeTone {
  if (status === 'settled') {
    return 'success';
  }
  return isFinalStatus(status) ? 'danger' : 'warning';
}

/**
 * Maps a payment.
 *
 * @param dto - Payment from the API.
 * @returns The payment model.
 * @pattern Adapter.
 */
export function toPayment(dto: Schemas['Payment']): Payment {
  const authorisation = dto.authorisation;
  return {
    id: dto.id,
    status: kebab<PaymentStatus>(dto.status),
    debtorAccountId: dto.debtorAccountId,
    creditorName: dto.creditor.name,
    creditorIdentifier: toIdentifier(dto.creditor.identifier).display,
    amount: dto.amount,
    fee: dto.fee ?? null,
    rail: dto.rail,
    internal: dto.internal ?? false,
    remittance: dto.remittanceInformation ?? null,
    endToEndId: dto.endToEndId ?? null,
    authorisation: authorisation
      ? {
          id: authorisation.id,
          methods: authorisation.methods.map((method) => (method === 'OTP' ? 'otp' : 'passkey')),
          amount: authorisation.amount,
          payeeName: authorisation.payeeName,
          otpDestination: authorisation.otpDestination ?? null,
          passkeyChallenge: authorisation.passkeyChallenge ?? null,
          attemptsLeft: authorisation.attemptsLeft ?? 0,
          expiresAt: authorisation.expiresAt,
        }
      : null,
    rejectionReason: dto.rejectionReason ?? null,
    createdAt: dto.createdAt,
    settledAt: dto.settledAt ?? null,
  };
}

/**
 * Writes a payment draft in wire format.
 *
 * @param draft - Transfer the customer is about to make.
 * @returns The body of `POST /payments`.
 */
export function toPaymentInputDto(draft: PaymentDraft): Schemas['PaymentInput'] {
  return {
    debtorAccountId: draft.debtorAccountId,
    creditor: {
      name: draft.creditorName.trim(),
      identifier: toIdentifierDto(draft.creditorIdentifier),
    },
    beneficiaryId: draft.beneficiaryId,
    amount: draft.amount,
    rail: draft.rail,
    remittanceInformation: draft.remittance.trim() || null,
    payeeVerification: draft.payeeVerification
      ? (draft.payeeVerification
          .toUpperCase()
          .replaceAll('-', '_') as Schemas['PayeeVerification']['result'])
      : null,
  };
}

/**
 * Writes a payment confirmation in wire format.
 *
 * @param input - Code or passkey assertion.
 * @returns The body of `POST /payments/{id}/authorisation`.
 */
export function toAuthorisationDto(input: AuthorisationInput): Schemas['AuthorisationInput'] {
  return {
    method: input.method === 'otp' ? 'OTP' : 'PASSKEY',
    otp: input.otp ?? null,
    passkeyAssertion: (input.passkeyAssertion as Record<string, unknown> | undefined) ?? null,
  };
}

/**
 * Maps a verification of payee answer.
 *
 * @param dto - Answer from the API.
 * @returns The verification model.
 */
export function toPayeeVerification(dto: Schemas['PayeeVerification']): PayeeVerification {
  return { result: VERIFICATION[dto.result], matchedName: dto.matchedName ?? null };
}

/**
 * Maps a saved beneficiary.
 *
 * @param dto - Beneficiary from the API.
 * @returns The beneficiary model.
 */
export function toBeneficiary(dto: Schemas['Beneficiary']): Beneficiary {
  return {
    id: dto.id,
    name: dto.name,
    identifier: toIdentifier(dto.identifier),
    verifiedName: dto.verifiedName ?? null,
  };
}
