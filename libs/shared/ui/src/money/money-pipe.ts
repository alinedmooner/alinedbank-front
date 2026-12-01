import type { PipeTransform } from '@angular/core';
import { LOCALE_ID, Pipe, inject } from '@angular/core';
import type { FormatMoneyOptions, Money } from '@ab/shared/util';
import { formatMoney } from '@ab/shared/util';

/**
 * Formats a {@link Money} amount for the application locale.
 *
 * Pure: recomputed only when the amount object or options change.
 *
 * @example
 * ```html
 * <span class="al-mono">{{ account.balance | money }}</span>
 * <span>{{ transaction.amount | money: { sign: 'always' } }}</span>
 * ```
 */
@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  /** Locale of the application. */
  private readonly locale = inject(LOCALE_ID);

  /**
   * Formats the amount.
   *
   * @param value - Amount, or nothing while it loads.
   * @param options - Sign and currency display.
   * @returns The localized amount, or an empty string.
   */
  transform(value: Money | null | undefined, options?: FormatMoneyOptions): string {
    return value ? formatMoney(value, this.locale, options) : '';
  }
}
