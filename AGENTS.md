# AGENTS.md

Instructions for anyone, human or agent, changing this repository. Read it before the first change of a session.

## What this is

The Angular front-end of AlinedBank, a realistic digital bank for learning and demonstration. The Spring Boot back-end does not exist yet: the front-end defines the API contract (OpenAPI 3.1, contract-first) and runs against Mock Service Worker handlers until the back-end implements it.

The `alinedbank-brain` repository is the living documentation: architecture, conventions, the canonical API contract, decisions (ADRs) and a log entry for every merged front-end PR. Keep it in sync (see "Workflow").

## Workflow

- `main` is protected. Every change goes through its own pull request with the `ci` check green. Never push to `main`.
- One PR per implementation step, small enough to review in one sitting. Squash-merge only.
- TDD: write the failing test first and commit it (`test(scope): ...`), then the implementation (`feat(scope): ...`), then any `refactor(scope): ...`. The branch history must show red before green.
- Conventional Commits, enforced by commitlint. Branch names: `feat/<scope>-<topic>`, `fix/...`, `chore/...`.
- No AI attribution: no `Co-Authored-By` trailers for assistants and no "generated with" footers in commits or PRs.
- Every front-end PR has a paired PR in `alinedbank-brain` that records what was built, how, why, the endpoints and state machines involved, and how to connect the back-end. Link the two PRs to each other.
- Before opening a PR run `pnpm verify` (format, lint, unit tests, production build).

## Toolchain

| Concern                  | Tool                                                                    | Command          |
| ------------------------ | ----------------------------------------------------------------------- | ---------------- |
| Package manager          | pnpm 12 (Node from `.nvmrc`)                                            | `pnpm install`   |
| Framework                | Angular 22, standalone, zoneless, OnPush, signals                       | `pnpm start`     |
| Unit and component tests | Vitest through `@angular/build:unit-test`                               | `pnpm test`      |
| TypeScript lint          | oxlint (+ angular-eslint and eslint-plugin-jsdoc rules via `jsPlugins`) | `pnpm lint:ts`   |
| Template lint            | ESLint with angular-eslint, **HTML files only**                         | `pnpm lint:html` |
| Style lint               | stylelint (plain CSS, tokens only)                                      | `pnpm lint:css`  |
| Formatting               | Prettier                                                                | `pnpm format`    |
| Git hooks                | lefthook (pre-commit lint, commit-msg commitlint)                       | automatic        |

oxlint cannot parse Angular templates, which is why ESLint exists in the repo and only for `*.html`. Do not add ESLint rules for TypeScript.

## Code conventions

- **Language**: all code, comments, docs, commits and PRs in English. User-facing text is marked for `@angular/localize` (`i18n` attributes, `$localize`), with English as the source locale.
- **JSDoc on everything** (JavaDoc style): every class, method, function, exported constant, interface, type, enum, property, input, output and signal gets a `/** ... */` block with a description; functions document every `@param` and `@returns`; use `@throws`, `@example`, `@see` and `@pattern` (the design pattern applied) where they help. The lint fails without them. Spec files are exempt.
- **Components**: standalone, `ChangeDetectionStrategy.OnPush`, `input()`/`output()`/`model()`, `inject()` instead of constructor parameters, `host: {}` instead of `@HostBinding`/`@HostListener`, new control flow (`@if`, `@for`, `@switch`, `@defer`), external `templateUrl`/`styleUrl` files.
- **State**: NgRx SignalStore for domain state, local signals for UI state, `computed`/`linkedSignal` for derivations. RxJS only at I/O edges.
- **Forms**: Signal Forms (`@angular/forms/signals`).
- **Money**: never do arithmetic on amounts in the client and never use floating point for money. Amounts arrive as integer minor units plus an ISO 4217 currency and are only formatted (`Intl.NumberFormat`).
- **Security**: no tokens in the browser (BFF session cookie), no `bypassSecurityTrust*`, no `innerHTML` with untrusted data, no `localStorage` for financial data. Front-end guards are UX only; the back-end authorizes.
- **Naming**: kebab-case files using the 2025 style guide (`account-list.ts`, `account-list.html`, `account-list.css`, `account-list.spec.ts`); selector prefix `ab-`; design system classes `al-*`, application classes `ab-*` in BEM.

## Architecture

```
projects/customer-web/      Customer banking app (PWA)
projects/backoffice/        Employee console (later)
libs/shared/ui/             Design system as Angular components + banking widgets
libs/shared/data-access/    API types generated from OpenAPI, HTTP core, interceptors
libs/shared/auth/           BFF session, guards, inactivity timeout
libs/shared/market/         Market strategies (Spain first, Mexico next)
libs/shared/util/           Pure helpers: money, identifiers, validators
libs/shared/testing/        Mock Service Worker handlers, factories, test helpers
libs/feature/<domain>/      feature/ (routed, smart) · ui/ (presentational) · data-access/ (store, API) · util/
```

- Import libraries through their alias (`@ab/shared/ui`, `@ab/feature/accounts`), never through relative paths that cross a library boundary.
- Dependency direction: app → feature → (ui, data-access, util); ui never imports data-access; features never import other features; shared libraries never import features.
- Patterns in use (documented with examples in the brain, `frontend/patterns.md`): container/presentational, facade (SignalStore), strategy (markets, payment rails), adapter (DTO → domain model), chain of responsibility (HTTP interceptors), provider factories (`provideX()` + `InjectionToken`), explicit state machines (payments, KYC), route-level code splitting and `@defer`.

## Styles

- Plain CSS only (no Sass, no Tailwind). Component styles live in the component's `.css` file.
- The Alined Labs design system is vendored unchanged under `libs/shared/ui/styles/alined-labs/`. Do not edit it; update it from the upstream package instead.
- Own CSS uses design tokens only (`var(--space-4)`, `var(--text-secondary)`, …). stylelint rejects literal colours, spacing, radii, font sizes, shadows and durations.
- Follow the design system checklist (`libs/shared/ui/styles/alined-labs/CHECKLIST.md`): visible focus, 24px targets, WCAG 2.2 AA contrast, `prefers-reduced-motion`, sentence case, no exclamation marks.
