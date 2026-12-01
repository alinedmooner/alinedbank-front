/**
 * Mock server hook for production builds: does nothing. Development builds replace this file
 * with `mocks.development.ts` (see `fileReplacements` in `angular.json`), so the mock server is
 * never part of a production bundle.
 *
 * @returns A resolved promise.
 */
export function startMocks(): Promise<void> {
  return Promise.resolve();
}
