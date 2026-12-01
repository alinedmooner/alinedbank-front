import { TestBed } from '@angular/core/testing';
import { IdleTimeout } from './idle-timeout';

const MINUTE = 60_000;

function setup() {
  const timeout = TestBed.inject(IdleTimeout);
  const onTimeout = vi.fn<() => void>();
  timeout.start({ timeoutMs: 5 * MINUTE, warningMs: MINUTE, onTimeout });
  return { timeout, onTimeout };
}

function act(): void {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
}

describe('IdleTimeout', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    TestBed.inject(IdleTimeout).stop();
    vi.useRealTimers();
  });

  it('warns one minute before the timeout and counts down', () => {
    const { timeout } = setup();

    vi.advanceTimersByTime(4 * MINUTE - 1000);
    expect(timeout.warning()).toBe(false);

    vi.advanceTimersByTime(1000);
    expect(timeout.warning()).toBe(true);
    expect(timeout.secondsLeft()).toBe(60);

    vi.advanceTimersByTime(15_000);
    expect(timeout.secondsLeft()).toBe(45);
  });

  it('times out once, then stops', () => {
    const { onTimeout } = setup();

    vi.advanceTimersByTime(5 * MINUTE);
    vi.advanceTimersByTime(5 * MINUTE);

    expect(onTimeout).toHaveBeenCalledOnce();
  });

  it('restarts the countdown on activity before the warning', () => {
    const { timeout, onTimeout } = setup();

    vi.advanceTimersByTime(3 * MINUTE);
    act();
    vi.advanceTimersByTime(3 * MINUTE);

    expect(timeout.warning()).toBe(false);
    expect(onTimeout).not.toHaveBeenCalled();
  });

  it('ignores activity once the warning shows; only extend() keeps the session', () => {
    const { timeout, onTimeout } = setup();

    vi.advanceTimersByTime(4 * MINUTE + 10_000);
    act();
    vi.advanceTimersByTime(50_000);
    expect(onTimeout).toHaveBeenCalledOnce();

    timeout.start({ timeoutMs: 5 * MINUTE, warningMs: MINUTE, onTimeout });
    vi.advanceTimersByTime(4 * MINUTE + 10_000);
    timeout.extend();

    expect(timeout.warning()).toBe(false);
    vi.advanceTimersByTime(4 * MINUTE);
    expect(onTimeout).toHaveBeenCalledOnce();
  });

  it('does nothing after stop()', () => {
    const { timeout, onTimeout } = setup();

    timeout.stop();
    vi.advanceTimersByTime(10 * MINUTE);

    expect(onTimeout).not.toHaveBeenCalled();
    expect(timeout.warning()).toBe(false);
  });
});
