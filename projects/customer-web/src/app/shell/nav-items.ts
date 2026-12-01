/** An entry of the primary navigation. */
export interface NavItem {
  /** Visible, localized label. */
  readonly label: string;
  /** Router path the entry opens. */
  readonly path: string;
}

/**
 * Entries of the primary navigation, in order. Feature areas add their entry when their routes
 * exist, so the navigation never links to a page that is not there.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: $localize`:@@nav.home:Home`, path: '/' },
  { label: $localize`:@@nav.accounts:Accounts`, path: '/accounts' },
  { label: $localize`:@@nav.payments:Payments`, path: '/payments' },
];
