import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { FormField, form, required, submit, validate } from '@angular/forms/signals';
import type { ApiError } from '@ab/shared/data-access';
import { MARKET } from '@ab/shared/market';
import { Button, Control, Field } from '@ab/shared/ui';
import type { PersonalDetailsForm } from '../data-access/onboarding';

/** Minimum age to open an account. */
const MINIMUM_AGE = 18;

/** Countries offered for nationality and residence, market countries first. */
const COUNTRIES = ['ES', 'MX', 'AR', 'CO', 'DE', 'FR', 'GB', 'IT', 'PT', 'US'] as const;

/**
 * Whether a person born on a date is at least {@link MINIMUM_AGE} today.
 *
 * @param dateOfBirth - ISO 8601 date.
 * @returns `true` when old enough.
 */
function isAdult(dateOfBirth: string): boolean {
  const birth = new Date(`${dateOfBirth}T00:00:00`);
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - MINIMUM_AGE);
  return birth <= limit;
}

/**
 * First onboarding step: name, date of birth, nationality, tax identifier (validated with the
 * market's rules) and address. Errors show once a field is left or the form is submitted;
 * field errors returned by the API show on their fields.
 *
 * @pattern Presentational component with a Signal Forms model; the page saves.
 */
@Component({
  selector: 'ab-personal-details-step',
  imports: [FormField, Field, Control, Button],
  templateUrl: './personal-details-step.html',
  styleUrl: './onboarding-step.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PersonalDetailsStep {
  /** Details saved earlier, to edit them. */
  readonly initial = input<PersonalDetailsForm | null>(null);

  /** Error of the last save, whose field errors show on their fields. */
  readonly serverError = input<ApiError | null>(null);

  /** Whether the page is saving. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted with valid details. */
  readonly save = output<PersonalDetailsForm>();

  /** Market of the customer, which decides the tax identifier. */
  protected readonly market = inject(MARKET);

  /** Country names in the application language. */
  private readonly regionNames = new Intl.DisplayNames([inject(LOCALE_ID)], { type: 'region' });

  /** Countries for the selects, with localized names. */
  protected readonly countries = COUNTRIES.map((code) => ({
    code,
    name: this.regionNames.of(code) ?? code,
  }));

  /** Form model, reset when `initial` changes. */
  protected readonly model = linkedSignal<PersonalDetailsForm>(
    () =>
      this.initial() ?? {
        firstName: '',
        lastName: '',
        dateOfBirth: '',
        nationality: this.market.code,
        taxId: '',
        address: {
          line1: '',
          line2: '',
          city: '',
          postalCode: '',
          region: '',
          country: this.market.code,
        },
      },
  );

  /** Signal form with the validation rules. */
  protected readonly details = form(this.model, (path) => {
    const taxIdLabel = this.market.taxId.label;
    required(path.firstName, {
      message: $localize`:@@onboarding.error.firstName:Enter your first name.`,
    });
    required(path.lastName, {
      message: $localize`:@@onboarding.error.lastName:Enter your last names.`,
    });
    required(path.dateOfBirth, {
      message: $localize`:@@onboarding.error.dateOfBirth:Enter your date of birth.`,
    });
    validate(path.dateOfBirth, ({ value }) =>
      !value() || isAdult(value())
        ? null
        : {
            kind: 'underage',
            message: $localize`:@@onboarding.error.underage:You must be 18 or older to open an account.`,
          },
    );
    required(path.nationality, {
      message: $localize`:@@onboarding.error.nationality:Choose your nationality.`,
    });
    required(path.taxId, {
      message: $localize`:@@onboarding.error.taxId:Enter your ${taxIdLabel}:label:.`,
    });
    validate(path.taxId, ({ value }) =>
      !value() || this.market.taxId.isValid(value())
        ? null
        : {
            kind: 'taxId',
            message: $localize`:@@onboarding.error.taxIdInvalid:Enter a valid ${taxIdLabel}:label:.`,
          },
    );
    required(path.address.line1, {
      message: $localize`:@@onboarding.error.line1:Enter your street and number.`,
    });
    required(path.address.postalCode, {
      message: $localize`:@@onboarding.error.postalCode:Enter your postal code.`,
    });
    required(path.address.city, { message: $localize`:@@onboarding.error.city:Enter your city.` });
    required(path.address.country, {
      message: $localize`:@@onboarding.error.country:Choose your country.`,
    });
  });

  /**
   * Message the API returned for a field.
   *
   * @param field - Dotted path of the field in the request body.
   * @returns The message, or `undefined`.
   */
  protected serverMessage(field: string): string | undefined {
    return this.serverError()?.fieldError(field)?.message;
  }

  /** Errors the API returned that belong to no visible field. */
  protected readonly generalError = computed(() => {
    const error = this.serverError();
    return error && error.fieldErrors.length === 0 ? (error.title ?? null) : null;
  });

  /**
   * Validates the whole form and emits the details when valid.
   *
   * @param event - Submit event, whose default navigation is prevented.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.details, {
      action: async () => {
        this.save.emit(this.model());
      },
    });
  }
}
