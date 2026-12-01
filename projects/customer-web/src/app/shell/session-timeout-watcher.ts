import { DestroyRef, Injectable, effect, inject, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { IdleTimeout, SessionStore } from '@ab/shared/auth';
import { DialogService } from '@ab/shared/ui';
import type { SessionTimeoutChoice } from './session-timeout-dialog';
import { SessionTimeoutDialog } from './session-timeout-dialog';

/** Session length used when the session does not state one (5 minutes). */
const DEFAULT_TIMEOUT_MS = 300_000;

/** How long before the timeout the warning appears. */
const WARNING_MS = 60_000;

/**
 * Enforces the session's inactivity timeout in the signed-in area: warns a minute before, keeps
 * the session when the customer stays (renewing it on the server with `GET /session`), and signs
 * out with `reason=idle` when the time runs out.
 *
 * Provided by the application shell, so it runs only while signed-in pages are shown.
 *
 * @pattern Mediator between the idle timer, the dialog service and the session store.
 */
// oxlint-disable-next-line @angular-eslint/use-injectable-provided-in -- scoped to AppShell on purpose: it must only run while the signed-in area is shown.
@Injectable()
export class SessionTimeoutWatcher {
  /** Inactivity timer. */
  private readonly idle = inject(IdleTimeout);

  /** Session store. */
  private readonly session = inject(SessionStore);

  /** Dialogs, for the warning. */
  private readonly dialogs = inject(DialogService);

  /** Router, for the sign-in page. */
  private readonly router = inject(Router);

  /** Stops the timer when the shell is destroyed and opens the warning when it starts. */
  constructor() {
    inject(DestroyRef).onDestroy(() => this.idle.stop());
    effect(() => {
      if (this.idle.warning()) {
        untracked(() => this.warn());
      }
    });
  }

  /** Starts watching with the session's timeout. */
  start(): void {
    this.idle.start({
      timeoutMs: this.session.session()?.idleTimeoutMs ?? DEFAULT_TIMEOUT_MS,
      warningMs: WARNING_MS,
      onTimeout: () => void this.timeOut(),
    });
  }

  /** Shows the warning and acts on the customer's choice. */
  private warn(): void {
    const ref = this.dialogs.open<SessionTimeoutChoice>(SessionTimeoutDialog, {
      closeOnBackdrop: false,
    });
    ref.closed.subscribe((choice) => {
      if (choice === 'sign-out') {
        void this.leave('signed-out');
        return;
      }
      if (this.idle.warning()) {
        this.idle.extend();
        void this.session.load();
      }
    });
  }

  /** Ends the session after the time ran out. */
  private async timeOut(): Promise<void> {
    await this.leave('idle');
  }

  /**
   * Signs out on the server and shows the sign-in page with the reason.
   *
   * @param reason - Why the session ended.
   */
  private async leave(reason: 'idle' | 'signed-out'): Promise<void> {
    this.idle.stop();
    this.dialogs.closeAll();
    await this.session.signOut();
    if (reason === 'idle') {
      this.session.expire('idle');
    }
    await this.router.navigateByUrl(`/sign-in?reason=${reason}`);
  }
}
