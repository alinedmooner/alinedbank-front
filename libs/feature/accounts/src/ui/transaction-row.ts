import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Badge, MoneyPipe } from '@ab/shared/ui';
import type { Transaction } from '../data-access/account';

/**
 * One line of the transaction history: who, what, and the amount with an explicit sign (`+`
 * for money in), so meaning never depends on colour. Pending and reversed transactions are
 * labelled; reversed amounts are struck through.
 *
 * @pattern Presentational (dumb) component.
 */
@Component({
  selector: 'ab-transaction-row',
  imports: [Badge, MoneyPipe],
  templateUrl: './transaction-row.html',
  styleUrl: './transaction-row.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionRow {
  /** Transaction to show. */
  readonly transaction = input.required<Transaction>();

  /** Main line: the counterparty, or the description when there is none. */
  protected readonly title = computed(
    () => this.transaction().counterpartyName ?? this.transaction().description,
  );

  /** Second line: the description, when the counterparty is the main line. */
  protected readonly subtitle = computed(() =>
    this.transaction().counterpartyName ? this.transaction().description : null,
  );
}
