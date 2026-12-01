import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
  signal,
} from '@angular/core';
import { Icon } from '../icon/icon';
import type { FieldStateSource } from './field-state';

/** Kind of native control projected into a field. */
export type ControlKind = 'input' | 'select' | 'textarea';

/** Height of the control: 32, 40 or 48px. */
export type FieldSize = 'sm' | 'md' | 'lg';

/** Counter that makes generated ids unique on the page. */
let nextId = 0;

/**
 * Form field of the design system: label, control frame, optional affixes, and a hint or
 * error message, wired for assistive technology.
 *
 * The native control is projected and marked with the {@link Control} directive, which takes
 * its `id`, `aria-describedby` and `aria-invalid` from this field. Bind `state` to a Signal
 * Forms field to show its first error once the user has left the field; `error` forces a
 * message (for example a server-side rejection).
 *
 * Required is the default and is never starred; set `optional` to mark the exceptions.
 *
 * @pattern Compound component: `ab-field` and `[abControl]` cooperate through dependency
 * injection.
 * @example
 * ```html
 * <ab-field label="Beneficiary name" [state]="form.name">
 *   <input abControl [formField]="form.name" autocomplete="name" />
 * </ab-field>
 * ```
 */
@Component({
  selector: 'ab-field',
  imports: [Icon],
  templateUrl: './field.html',
  styleUrl: './field.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-field' },
})
export class Field {
  /** Visible label, sentence case; may be a question ("Who are you paying?"). */
  readonly label = input.required<string>();

  /** One short sentence under the control. */
  readonly hint = input<string | undefined>(undefined);

  /** Appends a small "Optional" to the label. */
  readonly optional = input(false, { transform: booleanAttribute });

  /** Signal Forms field whose first error is shown after it is touched. */
  readonly state = input<FieldStateSource | undefined>(undefined);

  /** Error to show regardless of the form state; takes precedence over `state`. */
  readonly error = input<string | undefined>(undefined);

  /** Lucide icon shown before the value. */
  readonly prefixIcon = input<string | undefined>(undefined);

  /** Text shown after the value, such as a currency code or unit. */
  readonly suffix = input<string | undefined>(undefined);

  /** Height of the control. */
  readonly size = input<FieldSize>('md');

  /** Base for the ids generated for this field. */
  private readonly baseId = `ab-field-${nextId++}`;

  /** Id the control gets unless it declares its own. */
  readonly generatedControlId = `${this.baseId}-control`;

  /** Id of the hint or error element. */
  readonly helpId = `${this.baseId}-help`;

  /** Kind of the projected control, reported by {@link Control}. */
  private readonly kind = signal<ControlKind>('input');

  /** Id of the projected control, reported by {@link Control}. */
  readonly controlId = signal(this.generatedControlId);

  /** Message to show as an error, if any. */
  readonly errorMessage = computed(() => {
    const explicit = this.error();
    if (explicit) {
      return explicit;
    }
    const state = this.state()?.();
    if (!state?.touched() || !state.invalid()) {
      return undefined;
    }
    return state.errors().find((error) => error.message)?.message;
  });

  /** Whether the control should be announced as invalid. */
  readonly invalid = computed(() => this.errorMessage() !== undefined);

  /** Id of the element describing the control, when there is one. */
  readonly describedBy = computed(() =>
    this.errorMessage() !== undefined || this.hint() ? this.helpId : null,
  );

  /** Classes of the control frame. */
  protected readonly controlClasses = computed(() =>
    [
      'al-control',
      this.size() === 'md' ? null : `al-control--${this.size()}`,
      this.kind() === 'select' ? 'al-control--select' : null,
      this.kind() === 'textarea' ? 'al-control--multiline' : null,
      this.invalid() ? 'al-control--error' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Whether the select chevron is drawn. */
  protected readonly isSelect = computed(() => this.kind() === 'select');

  /**
   * Called by {@link Control} to report the projected element.
   *
   * @param kind - Which native control was projected.
   * @param id - Id the control ends up with.
   */
  registerControl(kind: ControlKind, id: string): void {
    this.kind.set(kind);
    this.controlId.set(id);
  }
}
