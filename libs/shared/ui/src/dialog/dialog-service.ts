import type { ComponentType } from '@angular/cdk/overlay';
import { Dialog as CdkDialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Injectable, InjectionToken, inject } from '@angular/core';

/** Ids a dialog's title and description must use, so the container can reference them. */
export interface DialogIds {
  /** Id of the element holding the dialog title (`aria-labelledby`). */
  readonly titleId: string;
  /** Id of the element holding the dialog description (`aria-describedby`). */
  readonly descriptionId: string;
}

/** Options for {@link DialogService.open}. */
export interface DialogOptions<D> {
  /** Data passed to the dialog component, read with {@link injectDialogData}. */
  readonly data?: D;
  /** Whether a click on the dimmed backdrop closes the dialog; Escape always does. Default true. */
  readonly closeOnBackdrop?: boolean;
}

/** Ids generated for the dialog being opened; provided to its component tree. */
export const DIALOG_IDS = new InjectionToken<DialogIds>('DIALOG_IDS');

/** Counter that makes generated ids unique on the page. */
let nextId = 0;

/**
 * Opens modal dialogs styled by the design system.
 *
 * Wraps the Angular CDK dialog, which provides the overlay, focus trap, focus restoration on
 * close, Escape handling and page scroll blocking. The service adds the design system backdrop
 * and the ids that link the container to the {@link Dialog} title and description.
 *
 * Dialogs close on navigation, so no dialog outlives the page that opened it.
 *
 * @pattern Facade over `@angular/cdk/dialog`.
 * @example
 * ```ts
 * const ref = inject(DialogService).open<boolean>(FreezeCardDialog, { data: { cardId } });
 * ref.closed.subscribe((confirmed) => …);
 * ```
 */
@Injectable({ providedIn: 'root' })
export class DialogService {
  /** The CDK dialog service being wrapped. */
  private readonly dialog = inject(CdkDialog);

  /**
   * Opens a component in a modal dialog.
   *
   * @param component - Component whose template is an `ab-dialog`.
   * @param options - Data and backdrop behaviour.
   * @returns Reference used to close the dialog or observe its result.
   */
  open<R = unknown, D = unknown>(
    component: ComponentType<unknown>,
    options: DialogOptions<D> = {},
  ): DialogRef<R> {
    const id = nextId++;
    const ids: DialogIds = {
      titleId: `ab-dialog-${id}-title`,
      descriptionId: `ab-dialog-${id}-description`,
    };
    const closeOnBackdrop = options.closeOnBackdrop ?? true;
    const ref = this.dialog.open<R, D | undefined>(component, {
      data: options.data,
      ariaModal: true,
      ariaLabelledBy: ids.titleId,
      ariaDescribedBy: ids.descriptionId,
      backdropClass: 'al-dialog__overlay',
      closeOnNavigation: true,
      disableClose: !closeOnBackdrop,
      providers: [{ provide: DIALOG_IDS, useValue: ids }],
    });
    if (!closeOnBackdrop) {
      ref.keydownEvents.subscribe((event) => {
        if (event.key === 'Escape') {
          ref.close();
        }
      });
    }
    return ref;
  }

  /** Closes every open dialog, for example when the session ends. */
  closeAll(): void {
    this.dialog.closeAll();
  }
}

/**
 * Injects the reference of the dialog the calling component is shown in.
 *
 * @returns The dialog reference, typed with the result the dialog closes with.
 */
export function injectDialogRef<R>(): DialogRef<R> {
  return inject<DialogRef<R>>(DialogRef);
}

/**
 * Injects the data the dialog was opened with.
 *
 * @returns The `data` passed to {@link DialogService.open}.
 */
export function injectDialogData<D>(): D {
  return inject<D>(DIALOG_DATA);
}
