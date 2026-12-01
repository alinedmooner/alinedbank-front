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
