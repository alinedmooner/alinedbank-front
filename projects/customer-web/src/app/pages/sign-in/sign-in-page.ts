import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { SessionStore } from '@ab/shared/auth';
import { Button, Logo } from '@ab/shared/ui';
import { map } from 'rxjs';

/** Notice shown for each reason a session ended. */
const NOTICES: Readonly<Record<string, string>> = {
  closed: $localize`:@@signIn.notice.closed:Your relationship with AlinedBank has ended. Contact us if you think this is a mistake.`,
  expired: $localize`:@@signIn.notice.expired:Your session ended. Sign in again to continue.`,
  idle: $localize`:@@signIn.notice.idle:We signed you out after a period of inactivity.`,
  'signed-out': $localize`:@@signIn.notice.signedOut:You have signed out.`,
};

/**
 * Public sign-in page. Explains why a previous session ended, if it did, and starts the
 * sign-in flow, which returns the customer to the page they were going to.
 *
 * @pattern Container (smart) component: reads the route and talks to the session store.
 */
@Component({
  selector: 'ab-sign-in-page',
  imports: [Button, Logo],
  templateUrl: './sign-in-page.html',
  styleUrl: './sign-in-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInPage {
  /** Session store that runs the sign-in flow. */
  private readonly session = inject(SessionStore);

  /** Query parameters of the page. */
  private readonly query = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params)),
  );

  /** Notice explaining why the previous session ended, if any. */
  protected readonly notice = computed(() => NOTICES[this.query()?.get('reason') ?? ''] ?? null);

  /** Whether the sign-in flow is running. */
  protected busy = false;

  /** Starts registration of a new customer. */
  protected register(): void {
    this.busy = true;
    void this.session.register();
  }

  /** Starts signing in and returns to the requested page afterwards. */
  protected signIn(): void {
    this.busy = true;
    void this.session.signIn(this.query()?.get('returnUrl') ?? null);
  }
}
