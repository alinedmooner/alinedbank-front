import { expect, test } from '@playwright/test';
import { signInAsAna } from './support';

test('a private page asks to sign in, then returns to it', async ({ page }) => {
  await page.goto('/accounts');

  await expect(page).toHaveURL(/\/sign-in\?returnUrl=%2Faccounts/);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();

  await expect(page).toHaveURL(/\/accounts$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Accounts' })).toBeVisible();
});

test('the dashboard shows the total, the accounts and recent activity, and signing out works', async ({
  page,
}) => {
  await signInAsAna(page);

  await expect(page.getByText('Total available')).toBeVisible();
  await expect(page.getByRole('link', { name: /Everyday/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recent activity' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('status')).toHaveText('You have signed out.');
});

test('an account shows its history and filters it', async ({ page }) => {
  await signInAsAna(page);
  await page.getByRole('link', { name: 'Accounts', exact: true }).click();
  await page.getByRole('link', { name: /Everyday/ }).click();

  await expect(page.getByRole('tab', { name: 'Transactions' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByLabel('Search').fill('nomina');

  await expect(page.getByText('Nómina noviembre').first()).toBeVisible();
  await expect(page.getByText('Mercadona')).toHaveCount(0);
});
