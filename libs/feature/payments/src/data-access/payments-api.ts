import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { ApiComponents } from '@ab/shared/data-access';
import { API_BASE_URL, IDEMPOTENCY_KEY } from '@ab/shared/data-access';
import { firstValueFrom } from 'rxjs';
import type {
  AuthorisationInput,
  IdentifierDraft,
  PayeeVerification,
  Payment,
  PaymentDraft,
} from './payment';
import {
  toAuthorisationDto,
  toIdentifierDto,
  toPayeeVerification,
  toPayment,
  toPaymentInputDto,
} from './payment-adapters';

/** Schemas of the API contract. */
type Schemas = ApiComponents['schemas'];

/**
 * Builds the request context carrying an idempotency key.
 *
 * @param key - Key of the customer's intent.
 * @returns The HTTP context.
 */
function idempotent(key: string): HttpContext {
  return new HttpContext().set(IDEMPOTENCY_KEY, key);
}

/**
 * Client of the payment endpoints. Money-moving requests take the idempotency key of the
 * customer's intent, which the caller keeps for retries.
 */
@Injectable({ providedIn: 'root' })
export class PaymentsApi {
  /** HTTP client configured by `provideApi()`. */
  private readonly http = inject(HttpClient);

  /** Base path of the API. */
  private readonly baseUrl = inject(API_BASE_URL);

  /**
   * Creates a payment; it waits for strong customer authentication.
   *
   * @param draft - The transfer.
   * @param idempotencyKey - Key of this intent, reused on retries.
   * @returns The created payment.
   */
  async create(draft: PaymentDraft, idempotencyKey: string): Promise<Payment> {
    return toPayment(
      await firstValueFrom(
        this.http.post<Schemas['Payment']>(`${this.baseUrl}/payments`, toPaymentInputDto(draft), {
          context: idempotent(idempotencyKey),
        }),
      ),
    );
  }

  /**
   * Confirms a payment with a code or a passkey.
   *
   * @param id - Payment identifier.
   * @param input - Code or passkey assertion.
   * @param idempotencyKey - Key of this confirmation attempt.
   * @returns The payment after authorisation.
   */
  async authorise(id: string, input: AuthorisationInput, idempotencyKey: string): Promise<Payment> {
    return toPayment(
      await firstValueFrom(
        this.http.post<Schemas['Payment']>(
          `${this.baseUrl}/payments/${encodeURIComponent(id)}/authorisation`,
          toAuthorisationDto(input),
          { context: idempotent(idempotencyKey) },
        ),
      ),
    );
  }

  /**
   * Reads a payment, to follow its status.
   *
   * @param id - Payment identifier.
   * @returns The payment.
   */
  async get(id: string): Promise<Payment> {
    return toPayment(
      await firstValueFrom(
        this.http.get<Schemas['Payment']>(`${this.baseUrl}/payments/${encodeURIComponent(id)}`),
      ),
    );
  }

  /**
   * Checks a payee name against an account (Verification of Payee).
   *
   * @param identifier - Account as typed.
   * @param name - Name as typed.
   * @returns How the name compares with the holder.
   */
  async verifyPayee(identifier: IdentifierDraft, name: string): Promise<PayeeVerification> {
    return toPayeeVerification(
      await firstValueFrom(
        this.http.post<Schemas['PayeeVerification']>(`${this.baseUrl}/payee-verifications`, {
          identifier: toIdentifierDto(identifier),
          name: name.trim(),
        }),
      ),
    );
  }
}
