import type { RequestHandler } from 'msw';

/**
 * Every mock handler of the bank API, in matching order. Features add their handlers here as
 * their endpoints enter the contract (`contracts/openapi.yaml`).
 */
export const handlers: RequestHandler[] = [];
