import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLinkActive } from '@angular/router';

/**
 * Navigation link of the design system, for use with `routerLink`.
 *
 * Composes the router's `RouterLinkActive`, so the link of the current page gets
 * `aria-current="page"`, which the design system styles with its sliding dot. Pass
 * `[routerLinkActiveOptions]="{ exact: true }"` for links to a parent path such as `/`.
 *
 * @pattern Host directive composition over `RouterLinkActive`.
 * @example
 * ```html
 * <a ab-nav-link routerLink="/accounts">Accounts</a>
 * ```
 */
@Component({
  selector: 'a[ab-nav-link]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: RouterLinkActive, inputs: ['routerLinkActiveOptions'] }],
  host: { class: 'al-navlink' },
})
export class NavLink {
  /** Configures the composed `RouterLinkActive` to announce the current page. */
  constructor() {
    inject(RouterLinkActive).ariaCurrentWhenActive = 'page';
  }
}
