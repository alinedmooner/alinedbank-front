import { DestroyRef, Injectable, inject, signal } from '@angular/core';

/** Tone of a toast; status tones get an icon. */
export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';

/** A single action offered by a toast, such as "Undo". */
export interface ToastAction {
  /** Button label, verb first. */
  readonly label: string;
  /** Called when the action is chosen; the toast is dismissed afterwards. */
  readonly run: () => void;
}

/** What to show in a toast. */
export interface ToastOptions {
  /** One short sentence with a full stop ("Transfer sent."). */
  readonly title: string;
  /** Optional second sentence. */
  readonly description?: string;
  /** Tone; defaults to `neutral`. */
  readonly tone?: ToastTone;
  /** Optional action. */
  readonly action?: ToastAction;
  /** Milliseconds before it dismisses itself; 0 keeps it until dismissed. Default 5000. */
  readonly duration?: number;
}

/** A toast currently on screen. */
export interface ToastItem extends ToastOptions {
  /** Identifier used to dismiss it. */
  readonly id: number;
  /** Resolved tone. */
  readonly tone: ToastTone;
}

/** Default time a toast stays on screen. */
const DEFAULT_DURATION = 5000;

/**
 * Queue of toast notifications shown by the {@link ToastRegion}.
 *
 * Toasts dismiss themselves after their duration unless it is 0. Timers are cleared when the
 * store is destroyed.
 *
 * @pattern Store (signal state + commands), consumed by a presentational region.
 * @example
 * ```ts
 * inject(ToastStore).show({ title: 'Transfer sent.', tone: 'success' });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class ToastStore {
  /** Writable list of toasts. */
  private readonly items = signal<readonly ToastItem[]>([]);

  /** Pending auto-dismiss timers by toast id. */
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  /** Identifier of the next toast. */
  private nextId = 0;

  /** Toasts currently on screen, oldest first. */
  readonly toasts = this.items.asReadonly();

  /** Clears pending timers when the store is destroyed. */
  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const timer of this.timers.values()) {
        clearTimeout(timer);
      }
      this.timers.clear();
    });
  }

  /**
   * Shows a toast.
   *
   * @param options - Content, tone, action and duration.
   * @returns The id of the toast, to dismiss it early.
   */
  show(options: ToastOptions): number {
    const id = this.nextId++;
    this.items.update((items) => [...items, { ...options, id, tone: options.tone ?? 'neutral' }]);
    const duration = options.duration ?? DEFAULT_DURATION;
    if (duration > 0) {
      this.timers.set(
        id,
        setTimeout(() => this.dismiss(id), duration),
      );
    }
    return id;
  }

  /**
   * Removes a toast and cancels its timer.
   *
   * @param id - Id returned by {@link show}.
   */
  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.items.update((items) => items.filter((item) => item.id !== id));
  }
}
