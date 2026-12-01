import type { Provider } from '@angular/core';
import { AuthFlow } from '@ab/shared/auth';
import { MockAuthFlow } from '@ab/shared/testing/browser';

/**
 * Mock server hook for development builds: starts Mock Service Worker so the application runs
 * against the contract's mock handlers instead of a back-end. Use the `bff` configuration
 * (`pnpm start:bff`) to talk to a real BFF instead.
 *
 * @returns Resolves once the worker controls the page.
 */
export async function startMocks(): Promise<void> {
  const { startMockServer } = await import('@ab/shared/testing/browser');
  await startMockServer();
}

/** In-page sign-in flow that talks to the mock API instead of the identity provider. */
export const mockProviders: Provider[] = [{ provide: AuthFlow, useClass: MockAuthFlow }];
