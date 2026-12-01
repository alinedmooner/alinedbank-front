import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { Icon } from '../icon/icon';
import { Loader } from '../loader/loader';

/** Visual weight of a button: one `primary` per view, the rest secondary or ghost. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';

/** Height of a button: 32, 40 or 48px. */
export type ButtonSize = 'sm' | 'md' | 'lg';

/** Side of the label the icon sits on. */
export type IconPosition = 'left' | 'right';

/**
 * Action control of the design system, applied to a native `<button>` or `<a>`.
 *
 * Keeping the native element preserves its semantics and attributes (`type`, `disabled`,
 * `href`, `routerLink`, form submission). Labels are sentence case and verb first ("Send
 * money"). While `loading`, the icon is replaced by the {@link Loader}, the button is disabled
 * and marked `aria-busy`.
 *
 * @pattern Attribute component over a native element, as in Angular Material.
 * @example
 * ```html
 * <button ab-button type="submit" [loading]="saving()">Send money</button>
 * <a ab-button variant="link" icon="arrow-right" iconPosition="right" routerLink="/accounts">
 *   All accounts
 * </a>
 * ```
 */
@Component({
  selector: 'button[ab-button], a[ab-button]',
  imports: [Icon, Loader],
  templateUrl: './button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
    '[attr.disabled]': 'disabledAttribute()',
  },
})
export class Button {
  /** Visual weight; defaults to the ink-filled `primary`. */
  readonly variant = input<ButtonVariant>('primary');

  /** Height; defaults to `md` (40px). */
  readonly size = input<ButtonSize>('md');

  /** Optional decorative Lucide icon next to the label. */
  readonly icon = input<string | undefined>(undefined);

  /** Side of the label the icon sits on; use `right` with `arrow-right` for forward actions. */
  readonly iconPosition = input<IconPosition>('left');

  /** Shows the loader and disables the button while an action is in progress. */
  readonly loading = input(false, { transform: booleanAttribute });

  /** Stretches the button to the width of its container. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  /** Native disabled state, mirrored so it can be combined with `loading`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-btn',
      `al-btn--${this.variant()}`,
      this.size() === 'md' ? null : `al-btn--${this.size()}`,
      this.fullWidth() ? 'al-btn--full' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Icon size: 18px for large buttons, 16px otherwise. */
  protected readonly iconSize = computed(() => (this.size() === 'lg' ? 18 : 16));

  /** Value of the `disabled` attribute: present while disabled or loading. */
  protected readonly disabledAttribute = computed(() =>
    this.disabled() || this.loading() ? '' : null,
  );
}
