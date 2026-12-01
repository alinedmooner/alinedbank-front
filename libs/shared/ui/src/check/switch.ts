import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
} from '@angular/core';

/** Size of the switch track: 28×16 or 36×20. */
export type SwitchSize = 'sm' | 'md';

/**
 * On/off switch of the design system, applied to a `<label>` that wraps a native
 * `<input type="checkbox">` and the label text. The component adds `role="switch"` to the input.
 *
 * Use it for settings that apply immediately; inside forms that are submitted, use a checkbox.
 *
 * @pattern Attribute component wrapping a projected native control.
 * @example
 * ```html
 * <label ab-switch><input type="checkbox" [formField]="settings.push" /> Push notifications</label>
 * ```
 */
@Component({
  selector: 'label[ab-switch]',
  templateUrl: './switch.html',
  styleUrl: './check.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-switch', '[class.al-switch--sm]': 'size() === "sm"' },
})
export class Switch {
  /** Caption under the label. */
  readonly description = input<string | undefined>(undefined);

  /** Track size; defaults to `md`. */
  readonly size = input<SwitchSize>('md');

  /** The `<label>` host element. */
  private readonly host = inject<ElementRef<HTMLLabelElement>>(ElementRef).nativeElement;

  /** Announces the projected checkbox as a switch once it is in the DOM. */
  constructor() {
    afterNextRender(() => this.host.querySelector('input')?.setAttribute('role', 'switch'));
  }
}
