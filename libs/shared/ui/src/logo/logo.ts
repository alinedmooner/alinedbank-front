import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LogoMark } from './logo-mark';

/** Which parts of the lockup are drawn. */
export type LogoVariant = 'lockup' | 'mark' | 'wordmark';

/** Wordmark size relative to the mark frame, measured from the brand sheet. */
const WORDMARK_RATIO = 0.73;

/** Gap between mark and wordmark relative to the mark frame. */
const GAP_RATIO = 0.31;

/**
 * The AlinedBank lockup: the bank's own mark and the live-type wordmark "alinedbank", one
 * lowercase word with "alined" heavy and "bank" medium, at the design system's lockup
 * proportions. Exposed to assistive technology as one image named "AlinedBank".
 *
 * @example
 * ```html
 * <a routerLink="/"><ab-logo [size]="28" /></a>
 * ```
 */
@Component({
  selector: 'ab-logo',
  imports: [LogoMark],
  templateUrl: './logo.html',
  styleUrl: './logo.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'al-logo',
    role: 'img',
    'aria-label': 'AlinedBank',
    '[style.--logo-fs]': 'fontSize()',
    '[style.--logo-gap]': 'gap()',
  },
})
export class Logo {
  /** Lockup (default), mark only, or wordmark only. */
  readonly variant = input<LogoVariant>('lockup');

  /** Frame size of the mark in pixels. */
  readonly size = input(32);

  /** The two words of the wordmark; a brand name, so never translated. */
  protected readonly wordmark = ['alined', 'bank'] as const;

  /** Whether the mark is drawn. */
  protected readonly showMark = computed(() => this.variant() !== 'wordmark');

  /** Whether the wordmark is drawn. */
  protected readonly showWord = computed(() => this.variant() !== 'mark');

  /** Wordmark font size as a CSS length. */
  protected readonly fontSize = computed(
    () => `${this.showMark() ? Math.round(this.size() * WORDMARK_RATIO) : 16}px`,
  );

  /** Gap between mark and wordmark as a CSS length. */
  protected readonly gap = computed(
    () => `${this.showMark() && this.showWord() ? Math.round(this.size() * GAP_RATIO) : 0}px`,
  );
}
