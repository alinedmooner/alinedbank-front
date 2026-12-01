import type { OnInit } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { SessionStore } from '@ab/shared/auth';
import { Button, DialogService, IconButton, Logo, NavLink, ThemeStore } from '@ab/shared/ui';
import { NAV_ITEMS } from './nav-items';
import { SessionTimeoutWatcher } from './session-timeout-watcher';

/**
 * Layout of every page behind sign-in: a sticky banner with the logo, the primary navigation,
 * the theme switch and sign-out, then the page in the `main` landmark the skip link targets.
 * While it is shown, the session's inactivity timeout is enforced.
 *
 * @pattern Container (smart) layout component; pages render inside its router outlet.
 */
@Component({
  selector: 'ab-app-shell',
  imports: [RouterOutlet, RouterLink, Logo, NavLink, IconButton, Button],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SessionTimeoutWatcher],
})
export class AppShell implements OnInit {
  /** Hides the banking navigation (onboarding); set through route data. */
  readonly minimal = input(false, { transform: booleanAttribute });

  /** Theme preference of the customer. */
  private readonly themeStore = inject(ThemeStore);

  /** Session, for signing out. */
  private readonly session = inject(SessionStore);

  /** Open dialogs, closed when signing out. */
  private readonly dialogs = inject(DialogService);

  /** Router, to show the sign-in page afterwards. */
  private readonly router = inject(Router);

  /** Inactivity timeout of the signed-in area. */
  private readonly timeoutWatcher = inject(SessionTimeoutWatcher);

  /** Entries of the primary navigation. */
  protected readonly navItems = NAV_ITEMS;

  /** Theme the switch would change to. */
  private readonly nextTheme = computed(() =>
    this.themeStore.theme() === 'dark' ? 'light' : 'dark',
  );

  /** Icon of the theme switch: the theme it switches to. */
  protected readonly themeIcon = computed(() => (this.nextTheme() === 'dark' ? 'moon' : 'sun'));

  /** Accessible name of the theme switch. */
  protected readonly themeLabel = computed(() =>
    this.nextTheme() === 'dark'
      ? $localize`:@@shell.theme.toDark:Switch to dark theme`
      : $localize`:@@shell.theme.toLight:Switch to light theme`,
  );

  /** Starts enforcing the inactivity timeout. */
  ngOnInit(): void {
    this.timeoutWatcher.start();
  }

  /** Switches between the light and dark themes. */
  protected toggleTheme(): void {
    this.themeStore.setPreference(this.nextTheme());
  }

  /** Ends the session and shows the sign-in page with a confirmation. */
  protected async signOut(): Promise<void> {
    await this.session.signOut();
    this.dialogs.closeAll();
    await this.router.navigateByUrl('/sign-in?reason=signed-out');
  }
}
