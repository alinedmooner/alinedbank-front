import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests of customer-web against the mock API (development build with Mock Service
 * Worker), in English. Run with `pnpm e2e`.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4400',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm exec ng serve customer-web --port 4400',
    url: 'http://localhost:4400',
    reuseExistingServer: !process.env['CI'],
    timeout: 180_000,
  },
});
