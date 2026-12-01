import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

/** Hue of a badge; status hues are functional, never decorative. */
export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

/** Fill of a badge. */
export type BadgeVariant = 'soft' | 'solid' | 'outline';

/**
 * Small status label (payment settled, card frozen, KYC under review).
 *
 * Meaning never relies on colour alone: the projected text carries it, and the dot is
 * decorative. `live` pulses the dot (stopped under `prefers-reduced-motion`).
 *
 * @example
 * ```html
 * <ab-badge tone="success" [dot]="true">Settled</ab-badge>
 * ```
 */
@Component({
  selector: 'ab-badge',
  templateUrl: './badge.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class Badge {
  /** Hue; defaults to `neutral`. */
  readonly tone = input<BadgeTone>('neutral');

  /** Fill; defaults to `soft`. */
  readonly variant = input<BadgeVariant>('soft');

  /** Height: `sm` or `md` (default). */
  readonly size = input<'sm' | 'md'>('md');

  /** Adds a status dot before the label. */
  readonly dot = input(false, { transform: booleanAttribute });

  /** Pulses the dot to signal a live state; implies `dot`. */
  readonly live = input(false, { transform: booleanAttribute });

  /** Sets the label in the mono face, for codes and references. */
  readonly mono = input(false, { transform: booleanAttribute });

  /** Whether the dot is drawn. */
  protected readonly hasDot = computed(() => this.dot() || this.live());

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-badge',
      `al-badge--${this.tone()}`,
      `al-badge--${this.variant()}`,
      this.size() === 'sm' ? 'al-badge--sm' : null,
      this.mono() ? 'al-badge--mono' : null,
      this.live() ? 'al-badge--live' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );
}
