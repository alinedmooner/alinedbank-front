import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SessionStore } from '@ab/shared/auth';
import { SignInPage } from './sign-in-page';

async function render(url: string) {
  const store = {
    signIn: vi.fn<(returnUrl: string | null) => Promise<void>>(() => Promise.resolve()),
    register: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'sign-in', component: SignInPage }]),
      { provide: SessionStore, useValue: store },
    ],
  });
  const harness = await RouterTestingHarness.create();
  await harness.navigateByUrl(url);
  return { store, root: harness.routeNativeElement as HTMLElement, harness };
}

describe('SignInPage', () => {
  it('renders its content in the main landmark the skip link targets', async () => {
    const { root } = await render('/sign-in');

    expect(root.querySelector('main#main')?.getAttribute('tabindex')).toBe('-1');
  });

  it('has one heading and one primary action', async () => {
    const { root } = await render('/sign-in');

    expect(root.querySelectorAll('h1')).toHaveLength(1);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Sign in to AlinedBank');
    expect(root.querySelectorAll('.al-btn--primary')).toHaveLength(1);
  });

  it('starts sign-in and passes the page the customer was going to', async () => {
    const { root, store } = await render('/sign-in?returnUrl=%2Faccounts');

    (root.querySelector('.al-btn--primary') as HTMLButtonElement).click();

    expect(store.signIn).toHaveBeenCalledWith('/accounts');
  });

  it('offers to open an account', async () => {
    const { root, store } = await render('/sign-in');
    const open = root.querySelector('[data-test="register"]') as HTMLButtonElement;

    expect(open.textContent?.trim()).toBe('Open an account');
    open.click();
    expect(store.register).toHaveBeenCalledOnce();
  });

  it.each([
    [
      'closed',
      'Your relationship with AlinedBank has ended. Contact us if you think this is a mistake.',
    ],
    ['expired', 'Your session ended. Sign in again to continue.'],
    ['idle', 'We signed you out after a period of inactivity.'],
    ['signed-out', 'You have signed out.'],
  ])('explains why the session ended (%s)', async (reason, message) => {
    const { root } = await render(`/sign-in?reason=${reason}`);

    expect(root.querySelector('[role="status"]')?.textContent?.trim()).toBe(message);
  });

  it('shows no notice on a plain visit', async () => {
    const { root } = await render('/sign-in');

    expect(root.querySelector('[role="status"]')).toBeNull();
  });
});
