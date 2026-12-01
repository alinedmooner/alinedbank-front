import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Checkbox of the design system, applied to a `<label>` that wraps a native
 * `<input type="checkbox">` and the label text.
 *
 * The native input stays in charge of state, keyboard and form binding (`[formField]`); the
 * component draws the box and tick after it.
 *
 * @pattern Attribute component wrapping a projected native control.
 * @example
 * ```html
 * <label ab-checkbox description="One email per statement.">
 *   <input type="checkbox" [formField]="settings.statements" />
 *   Email my statements
 * </label>
 * ```
 */
@Component({
  selector: 'label[ab-checkbox]',
  imports: [Icon],
  templateUrl: './checkbox.html',
  styleUrl: './check.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-check' },
})
export class Checkbox {
  /** Caption under the label. */
  readonly description = input<string | undefined>(undefined);
}
