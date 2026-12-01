import { Injectable } from '@angular/core';
import { AuthFlow } from '@ab/shared/auth';

/**
 * Development sign-in flow: instead of leaving for the identity provider, it tells the mock API
 * that the demo customer signed in, so the whole sign-in journey works without a back-end.
 */
@Injectable({ providedIn: 'root' })
export class MockAuthFlow extends AuthFlow {
  /**
   * Marks the demo customer as signed in.
   *
   * @param _returnUrl - Unused: the page does not leave.
   * @returns Resolves once the mock session exists.
   */
  override async start(_returnUrl: string): Promise<void> {
    await fetch('/__mock/sign-in', { method: 'POST' });
  }

  /**
   * Registers a new mock customer who must complete onboarding.
   *
   * @returns Resolves once the mock session exists.
   */
  override async register(): Promise<void> {
    await fetch('/__mock/register', { method: 'POST' });
  }

  /**
   * Ends the mock session.
   *
   * @returns Resolves once signed out.
   */
  override async signOut(): Promise<void> {
    await fetch('/logout', { method: 'POST' });
  }
}
