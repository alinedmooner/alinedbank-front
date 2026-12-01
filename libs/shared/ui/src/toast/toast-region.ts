import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Icon } from '../icon/icon';
import type { ToastItem, ToastTone } from './toast-store';
import { ToastStore } from './toast-store';

/** Corner of the viewport where toasts stack. */
export type ToastPosition = 'bottom-right' | 'bottom-left' | 'bottom-center' | 'top-right';

/** Icon shown for each tone; neutral toasts have none. */
const TONE_ICONS: Readonly<Record<ToastTone, string | undefined>> = {
  neutral: undefined,
  success: 'circle-check',
  warning: 'triangle-alert',
  danger: 'circle-alert',
};

/**
 * Fixed area where the {@link ToastStore}'s toasts stack, as an `aria-live="polite"` region.
 * Danger toasts use `role="alert"` so failures are announced immediately.
 *
 * Place it once, in the application shell.
 *
 * @example
 * ```html
 * <ab-toast-region />
 * ```
 */
@Component({
  selector: 'ab-toast-region',
  imports: [Icon],
  templateUrl: './toast-region.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    'aria-live': 'polite',
  },
})
export class ToastRegion {
  /** Corner of the viewport; defaults to bottom right. */
  readonly position = input<ToastPosition>('bottom-right');

  /** Store whose toasts are rendered. */
  protected readonly store = inject(ToastStore);

  /** Accessible name of the dismiss buttons. */
  protected readonly dismissLabel = $localize`:@@ui.toast.dismiss:Dismiss`;

  /** Design system classes for the current position. */
  protected readonly classes = computed(
    () => `al-toast-region al-toast-region--${this.position()}`,
  );

  /**
   * Icon for a toast's tone.
   *
   * @param toast - Toast being rendered.
   * @returns Lucide icon name, or `undefined` for neutral toasts.
   */
  protected iconFor(toast: ToastItem): string | undefined {
    return TONE_ICONS[toast.tone];
  }

  /**
   * Runs a toast's action and dismisses it.
   *
   * @param toast - Toast whose action was chosen.
   */
  protected runAction(toast: ToastItem): void {
    toast.action?.run();
    this.store.dismiss(toast.id);
  }
}
