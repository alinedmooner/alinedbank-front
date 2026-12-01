import {
  ChangeDetectionStrategy,
  Component,
  effect,
  output,
  signal,
  untracked,
} from '@angular/core';
import { FormField, debounce, form } from '@angular/forms/signals';
import { Control, Field, Radio } from '@ab/shared/ui';
import type { TransactionFilterValue } from '../data-access/transactions-store';

export type { TransactionFilterValue } from '../data-access/transactions-store';

/** Pause in typing, in milliseconds, before a search is run. */
const SEARCH_DEBOUNCE_MS = 300;

/**
 * Filters of the transaction history: free-text search (run when typing pauses), direction and
 * date range. Emits the whole filter value whenever it changes.
 *
 * @pattern Presentational component with a Signal Forms model.
 */
@Component({
  selector: 'ab-transaction-filters',
  imports: [FormField, Field, Control, Radio],
  templateUrl: './transaction-filters.html',
  styleUrl: './transaction-filters.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionFilters {
  /** Emitted with the filters whenever they change. */
  readonly filtersChange = output<TransactionFilterValue>();

  /** Form model. */
  protected readonly model = signal<TransactionFilterValue>({
    direction: 'all',
    q: '',
    from: '',
    to: '',
  });

  /** Signal form over the model; the search is debounced. */
  protected readonly filters = form(this.model, (path) => {
    debounce(path.q, SEARCH_DEBOUNCE_MS);
  });

  /** Emits the filters every time the model changes. */
  constructor() {
    effect(() => {
      const value = this.model();
      untracked(() => this.filtersChange.emit(value));
    });
  }
}
