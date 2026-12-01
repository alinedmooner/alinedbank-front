import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SessionStore } from '@ab/shared/auth';
import type { Theme } from '@ab/shared/ui';
import { DialogService, ThemeStore } from '@ab/shared/ui';
import { AppShell } from './app-shell';
import { SessionTimeoutWatcher } from './session-timeout-watcher';

async function render(minimal = false) {
  const theme = signal<Theme>('light');
  const themeStore = { theme, setPreference: vi.fn<(preference: string) => void>() };
  const session = { signOut: vi.fn<() => Promise<void>>(() => Promise.resolve()) };
  const dialogs = { closeAll: vi.fn<() => void>() };
  TestBed.configureTestingModule({
    providers: [
      provideRouter(
        [{ path: '', component: AppShell, data: { minimal }, children: [] }],
        withComponentInputBinding(),
      ),
      { provide: ThemeStore, useValue: themeStore },
      { provide: SessionStore, useValue: session },
      { provide: DialogService, useValue: dialogs },
    ],
  });
  TestBed.overrideComponent(AppShell, {
    set: {
      providers: [{ provide: SessionTimeoutWatcher, useValue: { start: vi.fn<() => void>() } }],
    },
  });
  const harness = await RouterTestingHarness.create('/');
  const root = harness.routeNativeElement as HTMLElement;
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  return { harness, root, theme, themeStore, session, dialogs, navigate };
}

describe('AppShell', () => {
  it('has a banner with the logo linking home', async () => {
    const { root } = await render();
    const banner = root.querySelector('header') as HTMLElement;
    const home = banner.querySelector('a[href="/"]') as HTMLAnchorElement;

    expect(home.querySelector('ab-logo')).not.toBeNull();
  });

  it('has a labelled primary navigation', async () => {
    const { root } = await render();
    const nav = root.querySelector('nav') as HTMLElement;

    expect(nav.getAttribute('aria-label')).toBe('Main');
    expect(
      [...nav.querySelectorAll('a.al-navlink')].map((link) => link.textContent?.trim()),
    ).toContain('Home');
  });

  it('hides the banking navigation in minimal mode, keeping sign-out', async () => {
    const { root } = await render(true);

    expect(root.querySelector('nav')).toBeNull();
    expect(root.querySelector('[data-test="sign-out"]')).not.toBeNull();
    expect(root.querySelector('main#main')).not.toBeNull();
  });

  it('renders the page in a focusable main landmark', async () => {
    const { root } = await render();
    const main = root.querySelector('main') as HTMLElement;

    expect(main.id).toBe('main');
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(main.querySelector('router-outlet')).not.toBeNull();
  });

  it('switches to the opposite theme', async () => {
    const { root, themeStore, theme, harness } = await render();
    const toggle = () => root.querySelector('[data-test="theme-toggle"]') as HTMLButtonElement;

    expect(toggle().getAttribute('aria-label')).toBe('Switch to dark theme');
    toggle().click();
    expect(themeStore.setPreference).toHaveBeenCalledWith('dark');

    theme.set('dark');
    harness.detectChanges();
    expect(toggle().getAttribute('aria-label')).toBe('Switch to light theme');
  });

  it('signs out, closes any dialog and explains it on the sign-in page', async () => {
    const { root, session, dialogs, navigate } = await render();

    (root.querySelector('[data-test="sign-out"]') as HTMLButtonElement).click();
    await Promise.resolve();
    await Promise.resolve();

    expect(session.signOut).toHaveBeenCalledOnce();
    expect(dialogs.closeAll).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/sign-in?reason=signed-out');
  });
});
