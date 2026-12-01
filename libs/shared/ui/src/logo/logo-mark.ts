import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Centre of one dot of the mark, in frame units. */
interface MarkDot {
  /** Horizontal centre. */
  readonly cx: number;
  /** Vertical centre. */
  readonly cy: number;
}

/** Three equal dots on a 45° diagonal, one diameter apart, inside a 4×4 frame. */
const DOTS: readonly MarkDot[] = [
  { cx: 1, cy: 3 },
  { cx: 2, cy: 2 },
  { cx: 3, cy: 1 },
];

/**
 * The brand mark, drawn in `currentColor`, so it follows the theme. Decorative: the lockup or
 * surrounding text carries the name.
 *
 * @example
 * ```html
 * <svg ab-logo-mark [size]="24"></svg>
 * ```
 */
@Component({
  selector: 'svg[ab-logo-mark]',
  templateUrl: './logo-mark.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'al-logo__mark',
    viewBox: '0 0 4 4',
    'aria-hidden': 'true',
    focusable: 'false',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
  },
})
export class LogoMark {
  /** Size of the frame in pixels; the dots span three quarters of it. */
  readonly size = input(32);

  /** Dots to draw, exposed to the template. */
  protected readonly dots = DOTS;
}
