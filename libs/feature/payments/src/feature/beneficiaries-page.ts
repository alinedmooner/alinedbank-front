import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Badge, Button, DialogService, IconButton, Loader, ToastStore } from '@ab/shared/ui';
import type { Beneficiary, BeneficiaryDraft } from '../data-access/payment';
import { BeneficiariesStore } from '../data-access/beneficiaries-store';
import { BeneficiaryForm } from '../ui/beneficiary-form';
import type { DeleteBeneficiaryData } from '../ui/delete-beneficiary-dialog';
import { DeleteBeneficiaryDialog } from '../ui/delete-beneficiary-dialog';

/**
 * Saved payees: list with the holder name confirmed by verification of payee, a shortcut to
 * send money, a form to add one and deletion with confirmation.
 *
 * @pattern Container (smart) component over the {@link BeneficiariesStore}.
 */
@Component({
  selector: 'ab-beneficiaries-page',
  imports: [RouterLink, Badge, Button, IconButton, Loader, BeneficiaryForm],
  templateUrl: './beneficiaries-page.html',
  styleUrl: './beneficiaries-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BeneficiariesPage implements OnInit {
  /** Saved payees. */
  protected readonly store = inject(BeneficiariesStore);

  /** Dialogs, for the delete confirmation. */
  private readonly dialogs = inject(DialogService);

  /** Toasts, for confirmations. */
  private readonly toasts = inject(ToastStore);

  /** Whether a payee is being saved. */
  protected readonly saving = signal(false);

  /** Loads the payees. */
  ngOnInit(): void {
    void this.store.load();
  }

  /**
   * Accessible name of a payee's delete button.
   *
   * @param beneficiary - Payee.
   * @returns E.g. "Delete Lucía Martín".
   */
  protected deleteLabel(beneficiary: Beneficiary): string {
    return $localize`:@@payees.delete.label:Delete ${beneficiary.name}:name:`;
  }

  /**
   * Saves a payee and confirms it.
   *
   * @param draft - Name and account.
   */
  protected async add(draft: BeneficiaryDraft): Promise<void> {
    this.saving.set(true);
    const created = await this.store.add(draft);
    this.saving.set(false);
    if (created) {
      this.toasts.show({
        title: $localize`:@@payees.added:Payee saved.`,
        tone: 'success',
        duration: 3000,
      });
    }
  }

  /**
   * Deletes a payee after confirmation.
   *
   * @param beneficiary - Payee to delete.
   */
  protected confirmDelete(beneficiary: Beneficiary): void {
    const data: DeleteBeneficiaryData = { name: beneficiary.name };
    this.dialogs.open<boolean>(DeleteBeneficiaryDialog, { data }).closed.subscribe((confirmed) => {
      if (confirmed) {
        void this.remove(beneficiary.id);
      }
    });
  }

  /**
   * Deletes a payee and confirms it.
   *
   * @param id - Payee identifier.
   */
  private async remove(id: string): Promise<void> {
    if (await this.store.remove(id)) {
      this.toasts.show({ title: $localize`:@@payees.deleted:Payee deleted.`, duration: 3000 });
    }
  }
}
