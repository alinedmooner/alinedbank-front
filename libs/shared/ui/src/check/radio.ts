import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Radio button of the design system, applied to a `<label>` that wraps a native
 * `<input type="radio">` and the label text. Group radios with the same `name`.
 *
 * @pattern Attribute component wrapping a projected native control.
 * @example
 * ```html
 * <label ab-radio><input type="radio" name="speed" value="instant" /> Instant transfer</label>
 * ```
 */
@Component({
  selector: 'label[ab-radio]',
  templateUrl: './radio.html',
  styleUrl: './check.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-check al-check--radio' },
})
export class Radio {
  /** Caption under the label. */
  readonly description = input<string | undefined>(undefined);
}
