import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Button, Dialog, DialogFooter, injectDialogData, injectDialogRef } from '@ab/shared/ui';

/** Data of the {@link DeleteBeneficiaryDialog}. */
export interface DeleteBeneficiaryData {
  /** Name of the payee to delete. */
  readonly name: string;
}

/**
 * Confirmation before deleting a payee; closes with `true` to delete.
 *
 * @pattern Presentational dialog content.
 */
@Component({
  selector: 'ab-delete-beneficiary-dialog',
  imports: [Dialog, DialogFooter, Button],
  templateUrl: './delete-beneficiary-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeleteBeneficiaryDialog {
  /** Dialog reference. */
  protected readonly ref = injectDialogRef<boolean>();

  /** Payee to delete. */
  protected readonly data = injectDialogData<DeleteBeneficiaryData>();

  /** Dialog title. */
  protected readonly heading = $localize`:@@payees.delete.title:Delete ${this.data.name}:name:?`;

  /** Dialog description. */
  protected readonly description = $localize`:@@payees.delete.body:Past transfers are not affected.`;
}
