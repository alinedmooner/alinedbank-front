import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** Options for {@link IdleTimeout.start}. */
export interface IdleTimeoutOptions {
  /** Inactivity, in milliseconds, after which `onTimeout` runs. */
  readonly timeoutMs: number;
  /** How long before the timeout the warning starts, in milliseconds. */
  readonly warningMs: number;
  /** Called once when the time runs out. */
  readonly onTimeout: () => void;
}

/** Events that count as customer activity. */
const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

/** How often the countdown is updated. */
const TICK_MS = 1000;

/**
 * Inactivity timer of a banking session (typically 5 minutes with a 1-minute warning).
 *
 * Customer activity before the warning restarts the countdown. Once the warning is showing,
 * activity is ignored and only an explicit {@link extend} keeps the session, so a stray mouse
 * movement never silently keeps an unattended session open.
 *
 * The server enforces the same timeout; this timer is what tells the customer about it.
 */
@Injectable({ providedIn: 'root' })
export class IdleTimeout {
  /** Document whose events count as activity. */
  private readonly document = inject(DOCUMENT);

  /** Whether the warning period has started. */
  private readonly warningState = signal(false);

  /** Whole seconds left before the timeout. */
  private readonly secondsLeftState = signal(0);

  /** Current options, while running. */
  private options: IdleTimeoutOptions | null = null;

  /** Time of the last counted activity. */
  private lastActivity = 0;

  /** Countdown interval, while running. */
  private interval: ReturnType<typeof setInterval> | undefined;

  /** Whether the warning period has started. */
  readonly warning = this.warningState.asReadonly();

  /** Whole seconds left before the timeout. */
  readonly secondsLeft = this.secondsLeftState.asReadonly();

  /** Records activity, unless the warning is already showing. */
  private readonly onActivity = (): void => {
    if (!this.warningState()) {
      this.lastActivity = Date.now();
    }
  };

  /** Stops the timer when the injector is destroyed. */
  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /**
   * Starts (or restarts) the timer.
   *
   * @param options - Timeout, warning period and timeout callback.
   */
  start(options: IdleTimeoutOptions): void {
    this.stop();
    this.options = options;
    this.lastActivity = Date.now();
    for (const type of ACTIVITY_EVENTS) {
      this.document.addEventListener(type, this.onActivity, { passive: true, capture: true });
    }
    this.interval = setInterval(() => this.tick(), TICK_MS);
    this.tick();
  }

  /** Ends the warning and restarts the countdown, after the customer chose to stay. */
  extend(): void {
    this.warningState.set(false);
    this.lastActivity = Date.now();
    this.tick();
  }

  /** Stops the timer and removes the activity listeners. */
  stop(): void {
    clearInterval(this.interval);
    this.interval = undefined;
    this.options = null;
    this.warningState.set(false);
    for (const type of ACTIVITY_EVENTS) {
      this.document.removeEventListener(type, this.onActivity, { capture: true });
    }
  }

  /** Updates the countdown and the warning, and fires the timeout when it is due. */
  private tick(): void {
    const options = this.options;
    if (!options) {
      return;
    }
    const remaining = options.timeoutMs - (Date.now() - this.lastActivity);
    if (remaining <= 0) {
      this.stop();
      options.onTimeout();
      return;
    }
    this.secondsLeftState.set(Math.ceil(remaining / 1000));
    if (remaining <= options.warningMs) {
      this.warningState.set(true);
    }
  }
}
