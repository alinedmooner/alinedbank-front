import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SessionStore } from '@ab/shared/auth';

/**
 * Landing page for signed-in customers. A placeholder greeting until the dashboard (roadmap
 * step 14) replaces it.
 */
@Component({
  selector: 'ab-home-page',
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  /** The signed-in customer's session. */
  protected readonly session = inject(SessionStore);
}
