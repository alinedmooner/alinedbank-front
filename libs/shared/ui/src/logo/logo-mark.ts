import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** One bar of the mark, in frame units. */
interface MarkBar {
  /** Left edge. */
  readonly x: number;
  /** Top edge. */
  readonly y: number;
  /** Height; every bar ends on the same baseline. */
  readonly height: number;
}

/** Width of each bar, in frame units. */
const BAR_WIDTH = 0.7;

/** Baseline every bar stands on, half a bar of clear space above the frame's bottom edge. */
const BASELINE = 3.5;

/** Heights of the three bars, rising left to right. */
const HEIGHTS = [1.2, 2.1, 3] as const;

/** Horizontal centres of the bars, symmetric in the 4×4 frame. */
const CENTRES = [0.9, 2, 3.1] as const;

/** The baseline rule the bars stand on: a capsule across the frame, half a bar thick. */
const BASELINE_RULE = 'M0.7 3.1h2.6a0.2 0.2 0 0 1 0 0.4h-2.6a0.2 0.2 0 0 1 0-0.4z';

/** The three bars of the mark. */
const BARS: readonly MarkBar[] = HEIGHTS.map((height, index) => ({
  x: (CENTRES[index] ?? 0) - BAR_WIDTH / 2,
  y: BASELINE - height,
  height,
}));

/**
 * The AlinedBank mark: three rounded bars standing on a drawn baseline and rising to the right,
 * inside a 4×4 frame. The common baseline is the "aligned" in the name; the rise is a growing
 * balance, read as a chart rather than a signal indicator thanks to the rule. It keeps the design system's grammar (pure geometry, sequences of three, the
 * up-right direction) while being the bank's own, distinct from the Alined Labs mark.
 * Drawn in `currentColor`, so it follows the theme, and decorative: the lockup or surrounding
 * text carries the name.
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
  /** Size of the frame in pixels. */
  readonly size = input(32);

  /** Bars to draw, exposed to the template. */
  protected readonly bars = BARS;

  /** Path of the baseline rule, exposed to the template. */
  protected readonly baseline = BASELINE_RULE;

  /** Width of each bar, exposed to the template. */
  protected readonly barWidth = BAR_WIDTH;
}
