import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IdleTimeout } from '@ab/shared/auth';
import { Button, Dialog, DialogFooter, injectDialogRef } from '@ab/shared/ui';

/** What the customer chose in the warning. */
export type SessionTimeoutChoice = 'stay' | 'sign-out';

/**
 * Warning shown one minute before an inactive session ends, with the time left and the choice
 * to stay signed in or sign out.
 *
 * The countdown is not a live region: announcing it every second would drown a screen reader.
 * The dialog itself is announced when it opens, with focus on "Stay signed in" (`cdkFocusInitial`)
 * so a reflexive Enter keeps the session rather than ending it.
 *
 * @pattern Presentational dialog content; the {@link SessionTimeoutWatcher} acts on the result.
 */
@Component({
  selector: 'ab-session-timeout-dialog',
  imports: [Dialog, DialogFooter, Button],
  templateUrl: './session-timeout-dialog.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionTimeoutDialog {
  /** Reference of the dialog, closed with the customer's choice. */
  protected readonly ref = injectDialogRef<SessionTimeoutChoice>();

  /** Timer providing the seconds left. */
  protected readonly idle = inject(IdleTimeout);

  /** Dialog title. */
  protected readonly heading = $localize`:@@sessionTimeout.title:Are you still there?`;

  /** Dialog description. */
  protected readonly description = $localize`:@@sessionTimeout.description:For your security, we sign you out after a few minutes without activity.`;
}
