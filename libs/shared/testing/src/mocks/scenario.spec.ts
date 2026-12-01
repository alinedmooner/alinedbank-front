import { DEFAULT_SCENARIO, SCENARIO_STORAGE_KEY, activeScenario } from './scenario';

class MemoryStorage {
  readonly values = new Map<string, string>();
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
  removeItem(key: string): void {
    this.values.delete(key);
  }
}

describe('activeScenario', () => {
  it('uses the default scenario when none is selected', () => {
    expect(activeScenario('http://localhost:4200/accounts', new MemoryStorage())).toBe(
      DEFAULT_SCENARIO,
    );
  });

  it('selects a scenario from the query string and remembers it for the tab', () => {
    const storage = new MemoryStorage();

    expect(activeScenario('http://localhost:4200/?scenario=insufficient-funds', storage)).toBe(
      'insufficient-funds',
    );
    expect(storage.getItem(SCENARIO_STORAGE_KEY)).toBe('insufficient-funds');
    expect(activeScenario('http://localhost:4200/payments', storage)).toBe('insufficient-funds');
  });

  it('returns to the default scenario with scenario=default', () => {
    const storage = new MemoryStorage();
    activeScenario('http://localhost:4200/?scenario=offline', storage);

    expect(activeScenario('http://localhost:4200/?scenario=default', storage)).toBe(
      DEFAULT_SCENARIO,
    );
    expect(storage.getItem(SCENARIO_STORAGE_KEY)).toBeNull();
  });

  it('ignores malformed scenario names', () => {
    expect(activeScenario('http://localhost:4200/?scenario=<script>', new MemoryStorage())).toBe(
      DEFAULT_SCENARIO,
    );
  });
});
