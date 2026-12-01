import type { OnInit } from '@angular/core';
import { Directive, ElementRef, inject } from '@angular/core';
import type { ControlKind } from './field';
import { Field } from './field';

/**
 * Marks the native `<input>`, `<select>` or `<textarea>` inside an {@link Field}.
 *
 * Gives the control the field's id (unless it has its own) and keeps `aria-describedby` and
 * `aria-invalid` in sync with the field's hint and error.
 *
 * @pattern Compound component part; resolves its parent {@link Field} through DI.
 */
@Directive({
  selector: 'input[abControl], select[abControl], textarea[abControl]',
  host: {
    '[attr.aria-describedby]': 'field.describedBy()',
    '[attr.aria-invalid]': 'field.invalid() ? "true" : null',
  },
})
export class Control implements OnInit {
  /** The field this control belongs to. */
  protected readonly field = inject(Field);

  /** The native control. */
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Assigns the id and reports the control to its field. */
  ngOnInit(): void {
    if (!this.element.id) {
      this.element.id = this.field.generatedControlId;
    }
    this.field.registerControl(this.element.tagName.toLowerCase() as ControlKind, this.element.id);
  }
}
