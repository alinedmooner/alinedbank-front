import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';

/** Side of the trigger the tooltip appears on. */
export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

/** Counter that makes generated ids unique on the page. */
let nextId = 0;

/**
 * Short hover and focus label for a control, typically an icon button. Wraps the trigger.
 *
 * Opens after `delay` on pointer hover or keyboard focus, closes on leave, blur or Escape
 * (WCAG 1.4.13), and describes the first focusable element inside with `aria-describedby`.
 * Never put essential information only in a tooltip.
 *
 * @example
 * ```html
 * <ab-tooltip text="Copy IBAN"><button ab-icon-button icon="copy" label="Copy IBAN"></button></ab-tooltip>
 * ```
 */
@Component({
  selector: 'ab-tooltip',
  templateUrl: './tooltip.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'al-tooltip-wrap',
    '(mouseenter)': 'scheduleOpen()',
    '(mouseleave)': 'close()',
    '(focusin)': 'scheduleOpen()',
    '(focusout)': 'close()',
    '(keydown.escape)': 'close()',
  },
})
export class Tooltip {
  /** Tooltip text. */
  readonly text = input.required<string>();

  /** Optional keyboard shortcut, shown in mono. */
  readonly shortcut = input<string | undefined>(undefined);

  /** Side of the trigger; defaults to `top`. */
  readonly placement = input<TooltipPlacement>('top');

  /** Milliseconds before opening; defaults to 300. */
  readonly delay = input(300);

  /** Id of the tooltip element. */
  protected readonly id = `ab-tooltip-${nextId++}`;

  /** Whether the tooltip is visible. */
  protected readonly open = signal(false);

  /** Design system classes for the current placement and state. */
  protected readonly classes = computed(
    () => `al-tooltip al-tooltip--${this.placement()}${this.open() ? ' al-tooltip--open' : ''}`,
  );

  /** Pending open timer. */
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Links the trigger to the tooltip and clears the timer on destroy. */
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      host
        .querySelector('a[href], button, input, select, textarea, [tabindex]')
        ?.setAttribute('aria-describedby', this.id);
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  /** Opens the tooltip after the configured delay. */
  protected scheduleOpen(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.open.set(true), this.delay());
  }

  /** Closes the tooltip and cancels a pending open. */
  protected close(): void {
    clearTimeout(this.timer);
    this.open.set(false);
  }
}
