import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Pill for filters, keywords and removable tokens.
 *
 * On a `<button>` it is a toggle (`aria-pressed` follows `selected`); on a `<span>` it is static
 * and can be `removable`, which adds a labelled 24px remove button. A remove button is not
 * offered on button hosts, because buttons cannot be nested.
 *
 * Long labels stay on one line and truncate; expose the full value with a `title` attribute.
 *
 * @example
 * ```html
 * <button ab-tag [selected]="filter() === 'groceries'" (click)="toggle('groceries')">Groceries</button>
 * <span ab-tag removable removeLabel="Remove Groceries filter" (removed)="clear()">Groceries</span>
 * ```
 */
@Component({
  selector: 'span[ab-tag], button[ab-tag]',
  imports: [Icon],
  templateUrl: './tag.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.aria-pressed]': 'isButton ? selected() : null',
  },
})
export class Tag {
  /** Leading Lucide icon. */
  readonly icon = input<string | undefined>(undefined);

  /** Ink fill for an active filter. */
  readonly selected = input(false, { transform: booleanAttribute });

  /** Height: 24px (`sm`) or 28px (`md`, default). */
  readonly size = input<'sm' | 'md'>('md');

  /** Adds the remove button (span hosts only). */
  readonly removable = input(false, { transform: booleanAttribute });

  /** Accessible name of the remove button; say what is removed ("Remove Groceries filter"). */
  readonly removeLabel = input($localize`:@@ui.tag.remove:Remove`);

  /** Emitted when the remove button is activated. */
  readonly removed = output<void>();

  /** Whether the host is a `<button>`, which makes the tag a toggle. */
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';

  /** Whether the remove button is drawn. */
  protected readonly showRemove = computed(() => this.removable() && !this.isButton);

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-tag',
      this.size() === 'sm' ? 'al-tag--sm' : null,
      this.isButton ? 'al-tag--clickable' : null,
      this.selected() ? 'al-tag--selected' : null,
      this.showRemove() ? 'al-tag--removable' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Icon size matching the tag height. */
  protected readonly iconSize = computed(() => (this.size() === 'sm' ? 12 : 14));

  /**
   * Emits {@link removed} without letting the click reach the tag itself.
   *
   * @param event - Click on the remove button.
   */
  protected remove(event: Event): void {
    event.stopPropagation();
    this.removed.emit();
  }
}
