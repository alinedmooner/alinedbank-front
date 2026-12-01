import { setupWorker } from 'msw/browser';
import { HttpNetworkFrame } from 'msw/experimental';
import { handlers } from './handlers';

/**
 * Starts the Mock Service Worker in the browser so the application runs without a back-end.
 *
 * Only the development build calls it (see `mocks.development.ts` in each application); the
 * production build replaces that file and never bundles MSW. Unhandled API requests are logged
 * as errors so a missing handler is noticed; other requests (assets, fonts) pass through.
 *
 * @returns Resolves once the worker controls the page.
 */
export async function startMockServer(): Promise<void> {
  await setupWorker(...handlers).start({
    quiet: false,
    onUnhandledFrame: ({ frame, defaults }) => {
      if (
        frame instanceof HttpNetworkFrame &&
        new URL(frame.data.request.url, location.href).pathname.startsWith('/api/')
      ) {
        defaults.error();
      }
    },
  });
}

export { MockAuthFlow } from './mock-auth-flow';
