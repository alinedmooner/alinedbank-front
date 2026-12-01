import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';

/** One dot of the mark: its centre on the 4×4 frame and its animation delay. */
interface LoaderDot {
  /** Horizontal centre in frame units. */
  readonly cx: number;
  /** Vertical centre in frame units. */
  readonly cy: number;
  /** Animation delay, so the dots light from bottom-left to top-right. */
  readonly delay: string;
}

/** The three dots of the mark on the 45° diagonal, one diameter apart. */
const DOTS: readonly LoaderDot[] = [
  { cx: 1, cy: 3, delay: '0s' },
  { cx: 2, cy: 2, delay: '0.15s' },
  { cx: 3, cy: 1, delay: '0.3s' },
];

/**
 * The only loading indicator of the design system: the brand mark, whose three dots light in
 * sequence along the diagonal on a 1.2s cycle (a slow pulse under `prefers-reduced-motion`).
 *
 * Applied to an `<svg>` element and announced as a `status` with an accessible label, unless
 * `decorative`: inside a busy button or a region that already announces the wait, a second
 * live region would make screen readers repeat themselves.
 *
 * @example
 * ```html
 * <svg ab-loader [size]="40" label="Loading accounts"></svg>
 * ```
 */
@Component({
  selector: 'svg[ab-loader]',
  templateUrl: './loader.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'al-loader',
    viewBox: '0 0 4 4',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[attr.role]': 'decorative() ? null : "status"',
    '[attr.aria-label]': 'decorative() ? null : label()',
    '[attr.aria-hidden]': 'decorative() ? "true" : null',
  },
})
export class Loader {
  /** Pixel size of the frame: 16 inline, 24 to 40 in panels, 64 to 96 for page states. */
  readonly size = input(16);

  /** Accessible label announced to assistive technology. */
  readonly label = input($localize`:@@ui.loader.label:Loading`);

  /** Hides the loader from assistive technology when its container already announces the wait. */
  readonly decorative = input(false, { transform: booleanAttribute });

  /** Dots to draw, exposed to the template. */
  protected readonly dots = DOTS;
}
