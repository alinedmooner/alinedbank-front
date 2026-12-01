import type { AccountIdentifier, AccountType } from '../data-access/account';

/**
 * Localized name of an account type.
 *
 * @param type - Account type.
 * @returns E.g. "Current account".
 */
export function accountTypeLabel(type: AccountType): string {
  return type === 'current'
    ? $localize`:@@accounts.type.current:Current account`
    : $localize`:@@accounts.type.savings:Savings account`;
}

/**
 * Name of an account identifier kind; the acronyms are the same in every language.
 *
 * @param identifier - Account identifier.
 * @returns "IBAN" or "CLABE".
 */
export function identifierLabel(identifier: AccountIdentifier): string {
  return identifier.kind === 'iban' ? 'IBAN' : 'CLABE';
}
