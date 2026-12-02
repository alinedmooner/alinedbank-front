# AlinedBank · front-end

Angular front-end for AlinedBank, a realistic digital bank built for learning and demonstration. It talks to the bank's back-end through a backend for frontend (BFF), and can run against an in-browser mock server.

> Educational project. It does not hold or move real money.

## Develop

Requirements: Node.js from `.nvmrc` and pnpm 12.

```bash
pnpm install     # dependencies and Git hooks
pnpm start       # the app on http://localhost:4200 against the mock server
pnpm start:bff   # the app against a back-end BFF on http://localhost:8080
pnpm verify      # format, lint, unit tests, i18n check and production build
pnpm e2e         # Playwright journeys against the mock server
pnpm e2e:bff     # Playwright journeys against a running back-end
```

## Structure

```text
projects/customer-web/      Customer banking app
libs/shared/ui/             Design system components and banking widgets
libs/shared/data-access/    API types generated from contracts/openapi.yaml, HTTP core, interceptors
libs/shared/auth/           BFF session, guards, inactivity timeout
libs/shared/market/         Market strategies (Spain, Mexico)
libs/shared/util/           Pure helpers: money, identifiers, validators
libs/shared/testing/        Mock Service Worker handlers, factories, test helpers
libs/feature/<domain>/      feature/ (routed) · ui/ (presentational) · data-access/ (store, API) · util/
```

## Conventions

- Angular standalone components with OnPush, signals and the new control flow; NgRx SignalStore for domain state; Signal Forms.
- JSDoc on every declaration; oxlint for TypeScript, ESLint for templates only, stylelint with design tokens only, Prettier.
- Money arrives as integer minor units plus an ISO 4217 currency and is only formatted, never computed.
- No tokens in the browser: the BFF keeps the session in an HttpOnly cookie, and unsafe requests echo the `XSRF-TOKEN` cookie.
- User-facing text is marked for `@angular/localize`, with English as the source locale and Spanish (Spain, Mexico) translations.
- Conventional Commits.
