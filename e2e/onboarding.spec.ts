import { expect, test } from '@playwright/test';

test('a new customer registers, completes onboarding and reaches the bank', async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto('/sign-in');
  await page.getByRole('button', { name: 'Open an account' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Open your account' })).toBeVisible();
  await page.getByLabel('First name').fill('Nuria');
  await page.getByLabel('Last names').fill('Gómez');
  await page.getByLabel('Date of birth').fill('1995-05-20');
  await page.getByLabel('DNI or NIE').fill('48151623L');
  await page.getByLabel('Address', { exact: true }).fill('Calle Mayor 1');
  await page.getByLabel('Postal code').fill('28013');
  await page.getByLabel('City').fill('Madrid');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByRole('button', { name: 'Verify my identity' }).click();
  await expect(page.getByRole('status')).toContainText('Checking your identity');

  await expect(page.getByRole('heading', { name: 'Read and accept' })).toBeVisible({
    timeout: 15_000,
  });
  // The design system hides the native checkbox and draws its own; people click the label.
  await page.getByText('I accept the').click();
  await page.getByText('I have read the').click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Check and submit' })).toBeVisible();
  await page.getByRole('button', { name: 'Submit application' }).click();
  await expect(page.getByRole('status')).toContainText('reviewing your application');

  await expect(page.getByRole('heading', { level: 1, name: 'Hello, Nuria.' })).toBeVisible({
    timeout: 20_000,
  });
});

test('the identity check rejects an applicant in the kyc-rejected scenario', async ({ page }) => {
  test.setTimeout(45_000);
  await page.goto('/sign-in?scenario=kyc-rejected');
  await page.getByRole('button', { name: 'Open an account' }).click();
  await page.getByLabel('First name').fill('Nuria');
  await page.getByLabel('Last names').fill('Gómez');
  await page.getByLabel('Date of birth').fill('1995-05-20');
  await page.getByLabel('DNI or NIE').fill('48151623L');
  await page.getByLabel('Address', { exact: true }).fill('Calle Mayor 1');
  await page.getByLabel('Postal code').fill('28013');
  await page.getByLabel('City').fill('Madrid');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Verify my identity' }).click();

  await expect(
    page.getByRole('heading', { name: 'We could not verify your identity' }),
  ).toBeVisible({
    timeout: 15_000,
  });
});
