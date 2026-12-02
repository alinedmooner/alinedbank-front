import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end journeys of customer-web against the real back-end: the BFF on :8080, Keycloak on
 * :8180 and the simulators on :8095 must be running. The app is served in `bff` mode on :4400,
 * which proxies `/api`, `/login`, `/logout` and `/oauth2` to the BFF. Run with `pnpm e2e:bff`; it
 * is not part of CI.
 */
export default defineConfig({
  testDir: './e2e-bff',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4400',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm exec ng serve customer-web --configuration bff --port 4400',
    url: 'http://localhost:4400',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
