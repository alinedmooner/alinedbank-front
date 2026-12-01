import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@angular/cdk/dialog';
import { IdleTimeout } from '@ab/shared/auth';
import { SessionTimeoutDialog } from './session-timeout-dialog';

async function render() {
  const secondsLeft = signal(42);
  const ref = { close: vi.fn<(result?: string) => void>() };
  TestBed.configureTestingModule({
    providers: [
      { provide: IdleTimeout, useValue: { secondsLeft } },
      { provide: DialogRef, useValue: ref },
    ],
  });
  const fixture = TestBed.createComponent(SessionTimeoutDialog);
  await fixture.whenStable();
  return { root: fixture.nativeElement as HTMLElement, ref, secondsLeft, fixture };
}

describe('SessionTimeoutDialog', () => {
  it('asks whether the customer is still there and shows the time left', async () => {
    const { root } = await render();

    expect(root.querySelector('.al-dialog__title')?.textContent?.trim()).toBe(
      'Are you still there?',
    );
    expect(root.querySelector('[data-test="seconds-left"]')?.textContent?.trim()).toBe('42');
  });

  it('announces the countdown politely, not every second', async () => {
    const { root } = await render();

    expect(root.querySelector('[aria-live]')).toBeNull();
  });

  it('stays signed in or signs out', async () => {
    const { root, ref } = await render();
    const [signOut, stay] = [
      ...root.querySelectorAll('ab-dialog-footer button'),
    ] as HTMLButtonElement[];

    stay?.click();
    expect(ref.close).toHaveBeenLastCalledWith('stay');
    signOut?.click();
    expect(ref.close).toHaveBeenLastCalledWith('sign-out');
  });
});
