import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { Loader } from '../loader/loader';
import type { ButtonSize } from './button';

/** Visual weight of an icon button. */
export type IconButtonVariant = 'primary' | 'secondary' | 'ghost';

/** Icon size for each button size: 16, 18 or 20px. */
const ICON_SIZES: Readonly<Record<ButtonSize, number>> = { sm: 16, md: 18, lg: 20 };

/**
 * Square, icon-only action (close, menu, copy, theme toggle) applied to a native `<button>` or
 * `<a>`. The `label` is mandatory: it becomes the accessible name and the tooltip.
 *
 * A `<button>` defaults to `type="button"` so it never submits a form by accident.
 *
 * @pattern Attribute component over a native element.
 * @example
 * ```html
 * <button ab-icon-button icon="copy" label="Copy IBAN" (click)="copy()"></button>
 * ```
 */
@Component({
  selector: 'button[ab-icon-button], a[ab-icon-button]',
  imports: [Icon, Loader],
  templateUrl: './icon-button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-label]': 'label()',
    '[attr.title]': 'label()',
    '[attr.type]': 'type()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
    '[attr.disabled]': 'disabled() || loading() ? "" : null',
  },
})
export class IconButton {
  /** Lucide kebab-case icon name. */
  readonly icon = input.required<string>();

  /** Accessible name and tooltip, e.g. "Close" or "Copy IBAN". */
  readonly label = input.required<string>();

  /** Visual weight; defaults to `ghost`. */
  readonly variant = input<IconButtonVariant>('ghost');

  /** Square size; defaults to `md` (40px). */
  readonly size = input<ButtonSize>('md');

  /** Button type; ignored on links. Defaults to `button`. */
  readonly type = input<'button' | 'submit' | 'reset'>('button');

  /** Swaps the icon for the loader and disables the control. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Native disabled state. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-btn',
      'al-btn--icon',
      `al-btn--${this.variant()}`,
      this.size() === 'md' ? null : `al-btn--${this.size()}`,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Pixel size of the icon for the current button size. */
  protected readonly iconSize = computed(() => ICON_SIZES[this.size()]);
}
