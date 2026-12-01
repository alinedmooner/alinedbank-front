import { TestBed } from '@angular/core/testing';
import type { TransactionFilterValue } from './transaction-filters';
import { TransactionFilters } from './transaction-filters';

async function render() {
  vi.useFakeTimers();
  const fixture = TestBed.createComponent(TransactionFilters);
  const changes: TransactionFilterValue[] = [];
  fixture.componentInstance.filtersChange.subscribe((value) => changes.push(value));
  TestBed.tick();
  return { fixture, root: fixture.nativeElement as HTMLElement, changes };
}

describe('TransactionFilters', () => {
  afterEach(() => vi.useRealTimers());

  it('labels every control', async () => {
    const { root } = await render();
    const labels = [...root.querySelectorAll('label')].map((label) => label.textContent?.trim());

    expect(labels).toEqual(expect.arrayContaining(['Search', 'From', 'To']));
    expect(root.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe('Direction');
  });

  it('emits the direction at once', async () => {
    const { root, changes } = await render();

    (root.querySelector('input[value="credit"]') as HTMLInputElement).click();
    TestBed.tick();

    expect(changes.at(-1)).toEqual({ direction: 'credit', q: '', from: '', to: '' });
  });

  it('waits until typing pauses before searching', async () => {
    const { root, changes } = await render();
    const search = root.querySelector('input[type="search"]') as HTMLInputElement;

    search.value = 'merc';
    search.dispatchEvent(new Event('input'));
    TestBed.tick();
    expect(changes.some((change) => change.q === 'merc')).toBe(false);

    // Signal Forms commits a debounced value in a microtask after the timer fires.
    await vi.advanceTimersByTimeAsync(300);
    TestBed.tick();
    expect(changes.at(-1)?.q).toBe('merc');
  });
});
