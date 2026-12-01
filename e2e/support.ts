import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

/** Signs the demo customer (Ana) in and waits for the dashboard. */
export async function signInAsAna(page: Page): Promise<void> {
  await page.goto('/sign-in');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Hello, Ana.' })).toBeVisible();
}
