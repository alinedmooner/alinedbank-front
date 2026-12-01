import { expect, test } from '@playwright/test';
import { signInAsAna } from './support';

test('a transfer to a saved payee goes through verification of payee and SCA', async ({ page }) => {
  test.setTimeout(45_000);
  await signInAsAna(page);
  await page.getByRole('link', { name: 'Payments', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Send money' })).toBeVisible();
  const form = page.locator('ab-transfer-form');

  // The design system hides the native radio and draws its own; people click the label.
  await form.getByText('Lucía Martín', { exact: true }).click();
  await page.getByLabel('Amount').fill('25.00');
  await page.getByLabel('Concept').fill('Dinner');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByText('The account holder is Lucía Martín Ruiz.')).toBeVisible();
  await page.getByRole('button', { name: 'Use this name' }).click();
  await expect(page.getByText('The name matches the account holder.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirm and send' }).click();

  await expect(page.getByText('Confirm sending €25.00 to Lucía Martín Ruiz.')).toBeVisible();
  await page.getByLabel('Code').fill('000000');
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.getByText(/2 attempts left/)).toBeVisible();

  await page.getByLabel('Code').fill('123456');
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Money sent' })).toBeVisible({
    timeout: 15_000,
  });
});

test('a name that does not match must be acknowledged before sending', async ({ page }) => {
  await signInAsAna(page);
  await page.getByRole('link', { name: 'Payments', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Send money' })).toBeVisible();
  await page.locator('ab-transfer-form').getByText('New payee', { exact: true }).click();
  await page.getByLabel('Payee name').fill('Pedro Sánchez');
  await page.getByLabel('IBAN').fill('ES12 0081 0200 2500 0123 4567');
  await page.getByLabel('Amount').fill('10');
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('alert')).toContainText(
    'The name does not match the account holder.',
  );
  const confirm = page.getByRole('button', { name: 'Confirm and send' });
  await expect(confirm).toBeDisabled();
  await page.getByText('I understand the risk and want to continue.').click();
  await expect(confirm).toBeEnabled();
});
