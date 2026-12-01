/**
 * Public API of `@ab/feature/accounts`: the accounts feature. Other features (the dashboard)
 * use its data-access layer; the application mounts its routes.
 */
export * from './accounts.routes';
export * from './data-access/account';
export * from './data-access/accounts-api';
export * from './data-access/accounts-store';
export * from './ui/account-card';
export * from './ui/transaction-row';
