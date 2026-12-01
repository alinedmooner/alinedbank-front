import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, form, submit, validate } from '@angular/forms/signals';
import type { ApiError } from '@ab/shared/data-access';
import { MARKET } from '@ab/shared/market';
import { Button, Control, Field } from '@ab/shared/ui';
import type { BeneficiaryDraft } from '../data-access/payment';

/**
 * Form to save a payee: a name and an account number validated with the market's rules.
 *
 * @pattern Presentational component with a Signal Forms model; the page saves.
 */
@Component({
  selector: 'ab-beneficiary-form',
  imports: [FormField, Field, Control, Button],
  templateUrl: './beneficiary-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BeneficiaryForm {
  /** Error of the last save. */
  readonly serverError = input<ApiError | null>(null);

  /** Whether the page is saving. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted with a valid payee. */
  readonly save = output<BeneficiaryDraft>();

  /** Market rules for account numbers. */
  protected readonly market = inject(MARKET);

  /** Form model. */
  protected readonly model = signal({ name: '', identifier: '' });

  /** Signal form with the validation rules. */
  protected readonly payee = form(this.model, (path) => {
    validate(path.name, ({ value }) =>
      value().trim()
        ? null
        : { kind: 'required', message: $localize`:@@transfer.error.name:Enter the payee's name.` },
    );
    validate(path.identifier, ({ value }) => {
      const label = this.market.accountIdentifier.label;
      if (!value().trim()) {
        return {
          kind: 'required',
          message: $localize`:@@transfer.error.identifier:Enter the ${label}:label:.`,
        };
      }
      return this.market.accountIdentifier.isValid(value())
        ? null
        : {
            kind: 'identifier',
            message: $localize`:@@transfer.error.identifierInvalid:Enter a valid ${label}:label:.`,
          };
    });
  });

  /** Message of a refusal that belongs to no field. */
  protected readonly generalError = computed(() => {
    const error = this.serverError();
    return error && error.fieldErrors.length === 0 ? (error.title ?? null) : null;
  });

  /**
   * Validates and emits the payee, then clears the form.
   *
   * @param event - Submit event, whose default navigation is prevented.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.payee, {
      action: async () => {
        const { name, identifier } = this.model();
        this.save.emit({
          name: name.trim(),
          identifier: { kind: this.market.accountIdentifier.kind, value: identifier },
        });
      },
    });
  }
}
