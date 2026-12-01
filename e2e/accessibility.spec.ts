import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { signInAsAna } from './support';

/** WCAG 2.2 A and AA, the level the European Accessibility Act requires of banking services. */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Runs axe on the current page in one colour scheme. Reduced motion is emulated (the design
 * system then zeroes every transition), so contrast is measured on final colours rather than
 * halfway through a colour transition.
 *
 * @param page - Page to audit.
 * @param colorScheme - Theme to audit.
 */
async function audit(page: Page, colorScheme: 'light' | 'dark'): Promise<void> {
  await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(results.violations, `${colorScheme} theme`).toEqual([]);
}

/**
 * Runs axe on the current page in both themes.
 *
 * @param page - Page to audit.
 */
async function expectAccessible(page: Page): Promise<void> {
  await audit(page, 'light');
  await audit(page, 'dark');
}

test('sign-in page', async ({ page }) => {
  await page.goto('/sign-in?reason=expired');
  await expectAccessible(page);
});

test('dashboard', async ({ page }) => {
  await signInAsAna(page);
  await expectAccessible(page);
});

test('account detail with history', async ({ page }) => {
  await signInAsAna(page);
  await page.goto('/accounts/acc_everyday');
  await expect(page.getByRole('tab', { name: 'Transactions' })).toBeVisible();
  await expectAccessible(page);
});

test('transfer form', async ({ page }) => {
  await signInAsAna(page);
  await page.goto('/payments');
  await expect(page.getByRole('heading', { level: 1, name: 'Send money' })).toBeVisible();
  await expectAccessible(page);
});

test('onboarding form', async ({ page }) => {
  await page.goto('/sign-in');
  await page.getByRole('button', { name: 'Open an account' }).click();
  await expect(page.getByRole('heading', { name: 'Tell us about you' })).toBeVisible();
  await expectAccessible(page);
});
