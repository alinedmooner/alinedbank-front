import type { RequestHandler } from 'msw';
import { accountsHandlers } from './accounts-handlers';
import { onboardingHandlers } from './onboarding-handlers';
import { paymentsHandlers } from './payments-handlers';
import { sessionHandlers } from './session-handlers';

/**
 * Every mock handler of the bank API, in matching order. Features add their handlers here as
 * their endpoints enter the contract (`contracts/openapi.yaml`).
 */
export const handlers: RequestHandler[] = [
  ...sessionHandlers,
  ...onboardingHandlers,
  ...accountsHandlers,
  ...paymentsHandlers,
];
