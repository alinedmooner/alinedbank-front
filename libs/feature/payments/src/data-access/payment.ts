import type { Money } from '@ab/shared/util';

/** Kind of domestic account number. */
export type IdentifierKind = 'iban' | 'clabe';

/** Account number with its display form. */
export interface PaymentIdentifier {
  /** IBAN or CLABE. */
  readonly kind: IdentifierKind;
  /** Wire format. */
  readonly value: string;
  /** Grouped display format. */
  readonly display: string;
}

/** Account number as typed by the customer. */
export interface IdentifierDraft {
  /** IBAN or CLABE. */
  readonly kind: IdentifierKind;
  /** Value as typed, spaces allowed. */
  readonly value: string;
}

/**
 * Lifecycle of a payment, following the payments state machine of the architecture:
 * created → pending authorisation (funds reserved, waiting for SCA) → validated → screened →
 * reserved → submitted → settled, or rejected, returned, cancelled.
 */
export type PaymentStatus =
  | 'created'
  | 'pending-authorisation'
  | 'validated'
  | 'screened'
  | 'reserved'
  | 'submitted'
  | 'settled'
  | 'rejected'
  | 'returned'
  | 'cancelled';

/** Strong customer authentication method. */
export type AuthorisationMethod = 'otp' | 'passkey';

/** Strong customer authentication challenge of one payment. */
export interface Authorisation {
  /** Challenge identifier. */
  readonly id: string;
  /** Methods the customer can use. */
  readonly methods: readonly AuthorisationMethod[];
  /** Amount the confirmation is bound to (dynamic linking). */
  readonly amount: Money;
  /** Payee the confirmation is bound to (dynamic linking). */
  readonly payeeName: string;
  /** Masked phone the code was sent to. */
  readonly otpDestination: string | null;
  /** WebAuthn challenge for a passkey confirmation. */
  readonly passkeyChallenge: string | null;
  /** Wrong codes allowed before the payment is cancelled. */
  readonly attemptsLeft: number;
  /** When the challenge expires, ISO 8601. */
  readonly expiresAt: string;
}

/** An outgoing payment. */
export interface Payment {
  /** Identifier. */
  readonly id: string;
  /** Lifecycle state. */
  readonly status: PaymentStatus;
  /** Account the money leaves. */
  readonly debtorAccountId: string;
  /** Payee name. */
  readonly creditorName: string;
  /** Payee account, display format. */
  readonly creditorIdentifier: string;
  /** Amount sent. */
  readonly amount: Money;
  /** Fee charged, or `null` when none. */
  readonly fee: Money | null;
  /** Rail used. */
  readonly rail: string;
  /** Whether the payee is another AlinedBank customer. */
  readonly internal: boolean;
  /** Concept shown to the payee. */
  readonly remittance: string | null;
  /** ISO 20022 end-to-end identification. */
  readonly endToEndId: string | null;
  /** Pending SCA challenge, if any. */
  readonly authorisation: Authorisation | null;
  /** End-user reason of a rejection or return. */
  readonly rejectionReason: string | null;
  /** Creation time, ISO 8601. */
  readonly createdAt: string;
  /** Settlement time, ISO 8601. */
  readonly settledAt: string | null;
}

/** Result of a verification of payee. */
export type PayeeVerificationResult = 'match' | 'close-match' | 'no-match' | 'not-possible';

/** Verification of payee answer. */
export interface PayeeVerification {
  /** How the name compares with the account holder. */
  readonly result: PayeeVerificationResult;
  /** Holder's name, for a close match. */
  readonly matchedName: string | null;
}

/** A transfer the customer is about to make. */
export interface PaymentDraft {
  /** Account the money leaves. */
  readonly debtorAccountId: string;
  /** Payee name as typed or saved. */
  readonly creditorName: string;
  /** Payee account as typed or saved. */
  readonly creditorIdentifier: IdentifierDraft;
  /** Saved beneficiary used, if any. */
  readonly beneficiaryId: string | null;
  /** Amount in minor units. */
  readonly amount: Money;
  /** Rail chosen. */
  readonly rail: string;
  /** Concept; empty for none. */
  readonly remittance: string;
  /** Verification result the customer saw. */
  readonly payeeVerification: PayeeVerificationResult | null;
}

/** Confirmation of a payment. */
export interface AuthorisationInput {
  /** Method used. */
  readonly method: AuthorisationMethod;
  /** Six-digit code, for `otp`. */
  readonly otp?: string;
  /** `PublicKeyCredential.toJSON()`, for `passkey`. */
  readonly passkeyAssertion?: object;
}

/** A saved payee. */
export interface Beneficiary {
  /** Identifier. */
  readonly id: string;
  /** Name chosen by the customer. */
  readonly name: string;
  /** Account number. */
  readonly identifier: PaymentIdentifier;
  /** Holder name confirmed by verification of payee, if any. */
  readonly verifiedName: string | null;
}

/** A payee to save. */
export interface BeneficiaryDraft {
  /** Name. */
  readonly name: string;
  /** Account number as typed. */
  readonly identifier: IdentifierDraft;
}
