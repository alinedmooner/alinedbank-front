import { DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { IconButton } from '../button/icon-button';
import { DIALOG_IDS } from './dialog-service';

/** Width of a dialog. */
export type DialogSize = 'sm' | 'md' | 'lg';

/**
 * Footer slot of a {@link Dialog}: the actions row under a hairline, right-aligned.
 */
@Component({
  selector: 'ab-dialog-footer',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'al-dialog__foot' },
})
export class DialogFooter {}

/**
 * Layout of a modal dialog: heading, description, close button, body and footer.
 *
 * Use it as the root of a component opened with {@link DialogService}. Its title and
 * description take the ids the service gave the dialog container, so the dialog is announced
 * with its name and description.
 *
 * @pattern Compound component with a footer slot.
 * @example
 * ```html
 * <ab-dialog heading="Freeze card" description="You can unfreeze it at any time.">
 *   <p>…</p>
 *   <ab-dialog-footer>
 *     <button ab-button variant="secondary" (click)="ref.close(false)">Cancel</button>
 *     <button ab-button (click)="ref.close(true)">Freeze card</button>
 *   </ab-dialog-footer>
 * </ab-dialog>
 * ```
 */
@Component({
  selector: 'ab-dialog',
  imports: [IconButton],
  templateUrl: './dialog.html',
  styleUrl: './dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class Dialog {
  /** Dialog title; required for an accessible name. */
  readonly heading = input.required<string>();

  /** One sentence under the title. */
  readonly description = input<string | undefined>(undefined);

  /** Width; defaults to `md`. */
  readonly size = input<DialogSize>('md');

  /** Whether the close button is shown. */
  readonly showClose = input(true);

  /** Reference of the dialog this layout is shown in, when opened through the service. */
  private readonly ref = inject(DialogRef, { optional: true });

  /** Ids shared with the dialog container. */
  protected readonly ids = inject(DIALOG_IDS, { optional: true }) ?? {
    titleId: 'ab-dialog-title',
    descriptionId: 'ab-dialog-description',
  };

  /** Accessible name of the close button. */
  protected readonly closeLabel = $localize`:@@ui.dialog.close:Close`;

  /** Design system classes for the current size. */
  protected readonly classes = computed(() =>
    this.size() === 'md' ? 'al-dialog' : `al-dialog al-dialog--${this.size()}`,
  );

  /** Closes the dialog without a result. */
  protected close(): void {
    this.ref?.close();
  }
}
