import { expect, test } from '@playwright/test';
import { latestCode, newCustomer, registerAndOnboard, SIMULATORS, whoAmI } from './support';

test('two new customers onboard, one receives a deposit and pays the other', async ({
  browser,
}) => {
  test.setTimeout(180_000);
  const payer = await (await browser.newContext()).newPage();
  const payee = await (await browser.newContext()).newPage();
  const sofia = newCustomer('Sofia');
  const pablo = newCustomer('Pablo');

  await registerAndOnboard(payer, sofia);
  await registerAndOnboard(payee, pablo);
  const from = await whoAmI(payer);
  const to = await whoAmI(payee);

  const deposit = await payer.request.post(`${SIMULATORS}/simulator/v1/rail/SEPA/incoming`, {
    data: {
      creditorIdentifier: from.iban,
      creditorName: 'Sofia Demo',
      amountMinor: 100_000,
      currency: 'EUR',
      debtorName: 'Acme Payroll',
      remittanceInformation: 'Salary',
    },
  });
  expect((await deposit.json()).status).toBe('ACSC');
  await payer.reload();
  await expect(payer.getByText('€1,000.00').first()).toBeVisible({ timeout: 15_000 });

  await payer.getByRole('link', { name: 'Payments', exact: true }).click();
  await expect(payer.getByRole('heading', { level: 1, name: 'Send money' })).toBeVisible();
  await payer.locator('ab-transfer-form').getByText('New payee', { exact: true }).click();
  await payer.getByLabel('Payee name').fill('Pablo Demo');
  await payer.getByLabel('IBAN').fill(to.iban);
  await payer.getByLabel('Amount').fill('25.00');
  await payer.getByLabel('Concept').fill('Dinner');
  await payer.getByRole('button', { name: 'Continue' }).click();
  await payer.getByRole('button', { name: 'Confirm and send' }).click();

  await expect(payer.getByText('Confirm sending €25.00 to Pablo Demo.')).toBeVisible();
  const code = await latestCode(payer, from.customerId);
  await payer.getByLabel('Code').fill(code === '000000' ? '111111' : '000000');
  await payer.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(payer.getByText('That code is not right. 2 attempts left.')).toBeVisible();

  await payer.getByLabel('Code').fill(code);
  await payer.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(payer.getByRole('heading', { level: 1, name: 'Money sent' })).toBeVisible({
    timeout: 20_000,
  });

  expect((await whoAmI(payer)).available).toBe(97_500);
  expect((await whoAmI(payee)).available).toBe(2_500);
});
