import { DOCUMENT } from '@angular/common';
import { Injectable, InjectionToken, inject } from '@angular/core';

/** Whether this browser supports WebAuthn passkeys. */
export const PASSKEYS_AVAILABLE = new InjectionToken<boolean>('PASSKEYS_AVAILABLE', {
  providedIn: 'root',
  factory: () => typeof inject(DOCUMENT).defaultView?.PublicKeyCredential === 'function',
});

/**
 * Decodes base64url into bytes.
 *
 * @param value - Base64url text.
 * @returns The bytes.
 */
function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replaceAll('-', '+').replaceAll('_', '/');
  return Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
}

/**
 * Asks the browser for a passkey assertion over a payment's challenge (WebAuthn), so the
 * passkey confirms exactly that amount and payee.
 */
@Injectable({ providedIn: 'root' })
export class PasskeyClient {
  /** Browser window. */
  private readonly view = inject(DOCUMENT).defaultView;

  /**
   * Gets an assertion with user verification.
   *
   * @param challenge - Base64url challenge from the payment's authorisation.
   * @returns The credential as JSON, or `null` when the customer cancelled.
   */
  async assert(challenge: string): Promise<object | null> {
    const credential = (await this.view?.navigator.credentials.get({
      publicKey: {
        challenge: fromBase64Url(challenge),
        userVerification: 'required',
        timeout: 60_000,
      },
    })) as PublicKeyCredential | null;
    return credential ? credential.toJSON() : null;
  }
}
