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
import { FormField, form, maxLength, submit, validate } from '@angular/forms/signals';
import type { ApiError } from '@ab/shared/data-access';
import { MARKET } from '@ab/shared/market';
import { Button, Checkbox, Control, Field, MoneyPipe, Radio } from '@ab/shared/ui';
import { formatMoney, parseMoney } from '@ab/shared/util';
import type { AccountOption } from '../data-access/payment-accounts';
import type { Beneficiary, PaymentDraft } from '../data-access/payment';

export type { AccountOption } from '../data-access/payment-accounts';

/** What the form emits to start the review. */
export interface TransferReview {
  /** The transfer. */
  readonly draft: PaymentDraft;
  /** Whether to save a new payee once sent. */
  readonly save: boolean;
}

/** Form model of a transfer. */
interface TransferModel {
  /** Source account. */
  accountId: string;
  /** Saved beneficiary or a new payee. */
  payeeMode: 'saved' | 'new';
  /** Chosen beneficiary. */
  beneficiaryId: string;
  /** New payee's name. */
  payeeName: string;
  /** New payee's account as typed. */
  identifier: string;
  /** Amount as typed in the locale. */
  amount: string;
  /** Concept. */
  remittance: string;
  /** Rail. */
  rail: string;
  /** Save the new payee. */
  save: boolean;
}

/** A validation failure of the form. */
interface FormError {
  /** Kind of failure. */
  readonly kind: string;
  /** Message shown under the field. */
  readonly message: string;
}

/**
 * Whether the customer is typing a new payee rather than choosing a saved one.
 *
 * @param payeeMode - Payee mode of the form.
 * @returns `true` for a new payee.
 */
function isNew(payeeMode: string): boolean {
  return payeeMode === 'new';
}

/** Inputs the form model depends on. */
interface TransferSource {
  /** Accounts money can leave from. */
  readonly accounts: readonly AccountOption[];
  /** Saved beneficiaries. */
  readonly beneficiaries: readonly Beneficiary[];
  /** Payee to select first. */
  readonly preselected: string | null;
}

/** Longest concept a SEPA or SPEI transfer carries. */
const MAX_REMITTANCE = 140;

/**
 * Transfer form: source account (with its available balance), payee (saved or new, validated
 * with the market's account rules), amount typed in the customer's locale, concept and rail.
 * The client-side checks are for convenience; the bank checks again.
 *
 * @pattern Presentational component with a Signal Forms model; the page reviews.
 */
@Component({
  selector: 'ab-transfer-form',
  imports: [FormField, Field, Control, Radio, Checkbox, Button, MoneyPipe],
  templateUrl: './transfer-form.html',
  styleUrl: './transfer-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferForm {
  /** Accounts money can leave from. */
  readonly accounts = input.required<readonly AccountOption[]>();

  /** Saved beneficiaries. */
  readonly beneficiaries = input.required<readonly Beneficiary[]>();

  /** Payee to select first, e.g. from the payees page. */
  readonly preselectedBeneficiaryId = input<string | null>(null);

  /** Error of the last attempt, whose field errors show on their fields. */
  readonly serverError = input<ApiError | null>(null);

  /** Whether the page is busy. */
  readonly busy = input(false, { transform: booleanAttribute });

  /** Emitted with a valid transfer. */
  readonly review = output<TransferReview>();

  /** Market rules for accounts and rails. */
  protected readonly market = inject(MARKET);

  /** Locale the amount is typed in. */
  private readonly locale = inject(LOCALE_ID);

  /** Form model; defaults follow the inputs. */
  protected readonly model = linkedSignal<TransferSource, TransferModel>({
    source: () => ({
      accounts: this.accounts(),
      beneficiaries: this.beneficiaries(),
      preselected: this.preselectedBeneficiaryId(),
    }),
    computation: (source, previous) => this.reconcile(source, previous?.value, previous?.source),
  });

  /**
   * Builds the form model when accounts or payees change, keeping what the customer already
   * chose and only filling what is missing or no longer valid. Data that arrives late (accounts
   * still loading, payees refreshed) must never silently change the transfer.
   *
   * @param source - Current accounts, payees and preselected payee.
   * @param previous - Model before the change, if any.
   * @param previousSource - Inputs before the change, if any.
   * @returns The reconciled model.
   */
  private reconcile(
    source: TransferSource,
    previous: TransferModel | undefined,
    previousSource: TransferSource | undefined,
  ): TransferModel {
    const hasAccount = (id: string | undefined): boolean =>
      source.accounts.some((account) => account.id === id);
    const hasPayee = (id: string | null | undefined): boolean =>
      source.beneficiaries.some((beneficiary) => beneficiary.id === id);
    const defaultPayee = hasPayee(source.preselected)
      ? (source.preselected ?? '')
      : (source.beneficiaries[0]?.id ?? '');
    if (!previous) {
      return {
        accountId: source.accounts[0]?.id ?? '',
        payeeMode: source.beneficiaries.length > 0 ? 'saved' : 'new',
        beneficiaryId: defaultPayee,
        payeeName: '',
        identifier: '',
        amount: '',
        remittance: '',
        rail: this.market.paymentRails[0]?.id ?? '',
        save: false,
      };
    }
    const typingNewPayee = Boolean(previous.payeeName || previous.identifier);
    if (source.preselected !== previousSource?.preselected && hasPayee(source.preselected)) {
      // A new preselection (e.g. "Send money" on the payees page) is an explicit choice.
      return { ...previous, payeeMode: 'saved', beneficiaryId: source.preselected ?? '' };
    }
    return {
      ...previous,
      accountId: hasAccount(previous.accountId)
        ? previous.accountId
        : (source.accounts[0]?.id ?? ''),
      payeeMode:
        source.beneficiaries.length === 0
          ? 'new'
          : previous.payeeMode === 'new' && !typingNewPayee
            ? 'saved'
            : previous.payeeMode,
      beneficiaryId: hasPayee(previous.beneficiaryId) ? previous.beneficiaryId : defaultPayee,
    };
  }

  /** Selected source account. */
  protected readonly account = computed(() =>
    this.accounts().find((candidate) => candidate.id === this.model().accountId),
  );

  /** Signal form with the validation rules. */
  protected readonly transfer = form(this.model, (path) => {
    validate(path.payeeName, ({ value, valueOf }) =>
      isNew(valueOf(path.payeeMode)) && !value().trim()
        ? { kind: 'required', message: $localize`:@@transfer.error.name:Enter the payee's name.` }
        : null,
    );
    validate(path.identifier, ({ value, valueOf }) => {
      if (!isNew(valueOf(path.payeeMode))) {
        return null;
      }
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
    validate(path.amount, ({ value, valueOf }) =>
      this.amountError(value(), valueOf(path.accountId)),
    );
    maxLength(path.remittance, MAX_REMITTANCE, {
      message: $localize`:@@transfer.error.remittance:Use 140 characters or fewer.`,
    });
  });

  /**
   * Message the bank returned for a field.
   *
   * @param field - Dotted path of the field in the request body.
   * @returns The message, or `undefined`.
   */
  protected serverMessage(field: string): string | undefined {
    return this.serverError()?.fieldError(field)?.message;
  }

  /**
   * Checks the typed amount against the source account.
   *
   * @param text - Amount as typed.
   * @param accountId - Source account.
   * @returns The validation error, or `null`.
   */
  private amountError(text: string, accountId: string): FormError | null {
    const account = this.accounts().find((candidate) => candidate.id === accountId);
    if (!text.trim()) {
      return { kind: 'required', message: $localize`:@@transfer.error.amount:Enter an amount.` };
    }
    const currency = account?.currency ?? 'EUR';
    const amountMinor = parseMoney(text, currency, this.locale);
    if (amountMinor === null) {
      const example = formatMoney({ amountMinor: 2550, currency }, this.locale, { display: 'code' })
        .replace(currency, '')
        .trim();
      return {
        kind: 'format',
        message: $localize`:@@transfer.error.amountFormat:Enter a valid amount, for example ${example}:example:.`,
      };
    }
    if (amountMinor <= 0) {
      return {
        kind: 'min',
        message: $localize`:@@transfer.error.amountZero:Enter an amount greater than zero.`,
      };
    }
    if (account && amountMinor > account.available.amountMinor) {
      return {
        kind: 'max',
        message: $localize`:@@transfer.error.amountAvailable:This is more than your available balance.`,
      };
    }
    return null;
  }

  /**
   * Validates the form and emits the transfer.
   *
   * @param event - Submit event, whose default navigation is prevented.
   */
  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    await submit(this.transfer, {
      action: async () => {
        const value = this.model();
        const account = this.account();
        const beneficiary = this.beneficiaries().find((item) => item.id === value.beneficiaryId);
        const saved = value.payeeMode === 'saved' && beneficiary;
        const currency = account?.currency ?? 'EUR';
        this.review.emit({
          draft: {
            debtorAccountId: value.accountId,
            creditorName: saved ? beneficiary.name : value.payeeName.trim(),
            creditorIdentifier: saved
              ? { kind: beneficiary.identifier.kind, value: beneficiary.identifier.value }
              : { kind: this.market.accountIdentifier.kind, value: value.identifier },
            beneficiaryId: saved ? beneficiary.id : null,
            amount: { amountMinor: parseMoney(value.amount, currency, this.locale) ?? 0, currency },
            rail: value.rail,
            remittance: value.remittance,
            payeeVerification: null,
          },
          save: !saved && value.save,
        });
      },
    });
  }
}
