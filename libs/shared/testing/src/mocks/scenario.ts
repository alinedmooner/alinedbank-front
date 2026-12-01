/** Scenario used when none is selected: everything succeeds. */
export const DEFAULT_SCENARIO = 'default';

/** Session storage key remembering the scenario for the browser tab. */
export const SCENARIO_STORAGE_KEY = 'ab.mock.scenario';

/** Scenario names are short kebab-case words. */
const SCENARIO_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Storage operations the scenario selection needs; `sessionStorage` satisfies it. */
export type ScenarioStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/**
 * Resolves the mock scenario for the current page.
 *
 * Open any page with `?scenario=<name>` to switch the mock server to a scenario (for example
 * `insufficient-funds`); the choice is kept for the tab until `?scenario=default`. Handlers read
 * the scenario to return the matching failure. The catalogue of scenarios is documented in the
 * brain repository (`contracts/mock-scenarios.md`).
 *
 * @param url - URL of the page.
 * @param storage - Where the choice is remembered, normally `sessionStorage`.
 * @returns The active scenario name.
 */
export function activeScenario(url: string, storage: ScenarioStorage): string {
  const requested = new URL(url).searchParams.get('scenario');
  if (requested === DEFAULT_SCENARIO) {
    storage.removeItem(SCENARIO_STORAGE_KEY);
    return DEFAULT_SCENARIO;
  }
  if (requested && SCENARIO_NAME.test(requested)) {
    storage.setItem(SCENARIO_STORAGE_KEY, requested);
    return requested;
  }
  return storage.getItem(SCENARIO_STORAGE_KEY) ?? DEFAULT_SCENARIO;
}

/**
 * Scenario of the page currently open in the browser; for use inside mock handlers.
 *
 * @returns The active scenario name, or the default outside a browser.
 */
export function currentScenario(): string {
  return typeof location === 'undefined'
    ? DEFAULT_SCENARIO
    : activeScenario(location.href, sessionStorage);
}
