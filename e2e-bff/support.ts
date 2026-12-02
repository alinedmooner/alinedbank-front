import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

/** The simulators: the payment rail and the SMS gateway of the local stack. */
export const SIMULATORS = 'http://127.0.0.1:8095';

/** Someone identified by the BFF. */
interface Identified {
  /** Their identifier. */
  readonly id: string;
}

/** The parts of `GET /api/v1/session` the journeys read. */
interface SessionBody {
  /** Who is signed in. */
  readonly customer: Identified;
}

/** An amount in minor units. */
interface MinorUnits {
  /** The amount. */
  readonly amountMinor: number;
}

/** The balances of an account. */
interface Balances {
  /** What the customer may spend. */
  readonly available: MinorUnits;
}

/** An account number. */
interface Identifier {
  /** The number, in wire format. */
  readonly value: string;
}

/** The parts of an account in `GET /api/v1/accounts` the journeys read. */
interface AccountBody {
  /** The account. */
  readonly id: string;
  /** Its number. */
  readonly identifier: Identifier;
  /** Its balances. */
  readonly balances: Balances;
}

/** The parts of `GET /api/v1/accounts` the journeys read. */
interface AccountList {
  /** The customer's accounts. */
  readonly items: readonly AccountBody[];
}

/** A text message the bank sent. */
interface Sms {
  /** What it says. */
  readonly text: string;
}

/** The parts of `GET /simulator/v1/sms` the journeys read. */
interface SmsInbox {
  /** Messages, newest first. */
  readonly items: readonly Sms[];
}

/** A customer created for one run. */
export interface Customer {
  /** Their first name, which the app greets them with. */
  readonly firstName: string;
  /** Their email, which is also their username. */
  readonly email: string;
}

/** Who a signed-in customer is, and their first account. */
export interface Identity {
  /** The customer's id. */
  readonly customerId: string;
  /** Their first account. */
  readonly accountId: string;
  /** Its IBAN. */
  readonly iban: string;
  /** Its available balance, in minor units. */
  readonly available: number;
}

/**
 * Creates a customer for this run, with a unique email.
 *
 * @param firstName - Their first name, which the app greets them with.
 * @returns The customer.
 */
export function newCustomer(firstName: string): Customer {
  const unique = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  return { firstName, email: `${firstName.toLowerCase()}.${unique}@example.test` };
}

/**
 * Registers a customer in Keycloak from the app's sign-in page and completes onboarding until the
 * dashboard greets them.
 *
 * @param page - A page in the customer's own browser context.
 * @param customer - Who registers.
 */
export async function registerAndOnboard(page: Page, customer: Customer): Promise<void> {
  await page.goto('/sign-in');
  await page.getByRole('button', { name: 'Open an account' }).click();

  // Keycloak's registration form.
  await page.locator('#email').fill(customer.email);
  await page.locator('#firstName').fill(customer.firstName);
  await page.locator('#lastName').fill('Demo');
  await page.locator('#password').fill('Local-only-1');
  await page.locator('#password-confirm').fill('Local-only-1');
  await page.locator('input[type="submit"], button[type="submit"]').first().click();

  await expect(page.getByRole('heading', { level: 1, name: 'Open your account' })).toBeVisible({
    timeout: 20_000,
  });
  await page.getByLabel('First name').fill(customer.firstName);
  await page.getByLabel('Last names').fill('Demo');
  await page.getByLabel('Date of birth').fill('1990-05-17');
  await page.getByLabel('DNI or NIE').fill('12345678Z');
  await page.getByLabel('Address', { exact: true }).fill('Calle Mayor 1');
  await page.getByLabel('Postal code').fill('28013');
  await page.getByLabel('City').fill('Madrid');
  await page.getByRole('button', { name: 'Continue' }).click();

  await page.getByRole('button', { name: 'Verify my identity' }).click();
  await expect(page.getByRole('heading', { name: 'Read and accept' })).toBeVisible({
    timeout: 20_000,
  });
  await page.getByText('I accept the').click();
  await page.getByText('I have read the').click();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { name: 'Check and submit' })).toBeVisible();
  await page.getByRole('button', { name: 'Submit application' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: `Hello, ${customer.firstName}.` }),
  ).toBeVisible({ timeout: 20_000 });
}

/**
 * Reads the signed-in customer's id and first account through the BFF, with the page's session.
 *
 * @param page - A signed-in page.
 * @returns The customer's id and their first account's id, number and available balance.
 */
export async function whoAmI(page: Page): Promise<Identity> {
  const session = (await (await page.request.get('/api/v1/session')).json()) as SessionBody;
  const accounts = (await (await page.request.get('/api/v1/accounts')).json()) as AccountList;
  const [account] = accounts.items;
  if (!account) {
    throw new Error('The customer has no account');
  }
  return {
    customerId: session.customer.id,
    accountId: account.id,
    iban: account.identifier.value,
    available: account.balances.available.amountMinor,
  };
}

/**
 * Reads the latest one-time code the bank sent a customer.
 *
 * @param page - Any page, for its request context.
 * @param customerId - The customer.
 * @returns The six digits.
 */
export async function latestCode(page: Page, customerId: string): Promise<string> {
  const inbox = (await (
    await page.request.get(`${SIMULATORS}/simulator/v1/sms?recipient=${customerId}`)
  ).json()) as SmsInbox;
  const code = /\b(\d{6})\b/.exec(inbox.items[0]?.text ?? '')?.[1];
  if (!code) {
    throw new Error('No one-time code was sent');
  }
  return code;
}
