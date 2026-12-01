import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RouterLink, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { NavLink } from './nav-link';

@Component({
  imports: [RouterLink, NavLink],
  template: `
    <nav>
      <a ab-nav-link routerLink="/" [routerLinkActiveOptions]="{ exact: true }">Home</a>
      <a ab-nav-link routerLink="/accounts">Accounts</a>
      <a ab-nav-link routerLink="/payments">Payments</a>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Menu {}

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

describe('NavLink', () => {
  it('applies the design system class and marks the current page', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'accounts', component: Page },
          { path: 'payments', component: Page },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create('/accounts');
    const fixture = TestBed.createComponent(Menu);
    await fixture.whenStable();
    const [home, accounts, payments] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll('a'),
    ] as HTMLAnchorElement[];

    expect(accounts?.classList).toContain('al-navlink');
    expect(home?.getAttribute('aria-current')).toBeNull();
    expect(accounts?.getAttribute('aria-current')).toBe('page');
    expect(payments?.getAttribute('aria-current')).toBeNull();

    await harness.navigateByUrl('/payments');
    await fixture.whenStable();

    expect(accounts?.getAttribute('aria-current')).toBeNull();
    expect(payments?.getAttribute('aria-current')).toBe('page');
  });
});
