import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { IdleTimeout, SessionStore } from '@ab/shared/auth';
import { DialogService } from '@ab/shared/ui';
import { Subject } from 'rxjs';
import { SessionTimeoutDialog } from './session-timeout-dialog';
import { SessionTimeoutWatcher } from './session-timeout-watcher';

interface StartOptions {
  timeoutMs: number;
  warningMs: number;
  onTimeout: () => void;
}

function setup() {
  const warning = signal(false);
  let options: StartOptions | undefined;
  const idle = {
    warning,
    secondsLeft: signal(60),
    start: vi.fn<(value: StartOptions) => void>((value) => {
      options = value;
    }),
    stop: vi.fn<() => void>(),
    extend: vi.fn<() => void>(),
  };
  const closed = new Subject<unknown>();
  const dialogRef = { close: vi.fn<() => void>(), closed };
  const dialogs = {
    open: vi.fn<(component: unknown) => typeof dialogRef>(() => dialogRef),
    closeAll: vi.fn<() => void>(),
  };
  const session = {
    session: signal({ idleTimeoutMs: 300_000 }),
    signOut: vi.fn<() => Promise<void>>(() => Promise.resolve()),
    expire: vi.fn<(reason: string) => void>(),
    load: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      SessionTimeoutWatcher,
      { provide: IdleTimeout, useValue: idle },
      { provide: DialogService, useValue: dialogs },
      { provide: SessionStore, useValue: session },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  const watcher = TestBed.inject(SessionTimeoutWatcher);
  watcher.start();
  TestBed.tick();
  return { idle, warning, dialogs, dialogRef, closed, session, navigate, options: () => options };
}

describe('SessionTimeoutWatcher', () => {
  it('uses the idle timeout of the session with a one-minute warning', () => {
    const { idle, options } = setup();

    expect(idle.start).toHaveBeenCalledOnce();
    expect(options()).toMatchObject({ timeoutMs: 300_000, warningMs: 60_000 });
  });

  it('opens the warning dialog when the warning starts', () => {
    const { warning, dialogs } = setup();

    warning.set(true);
    TestBed.tick();

    expect(dialogs.open).toHaveBeenCalledWith(SessionTimeoutDialog, { closeOnBackdrop: false });
  });

  it.each([
    ['chooses to stay', 'stay'],
    ['dismisses the warning, which shows they are present', undefined],
  ])('keeps the session when the customer %s', async (_case, result) => {
    const { warning, closed, idle, session } = setup();
    warning.set(true);
    TestBed.tick();

    closed.next(result);
    await Promise.resolve();

    expect(idle.extend).toHaveBeenCalledOnce();
    expect(session.load).toHaveBeenCalledOnce();
  });

  it('signs out when the customer chooses to leave', async () => {
    const { warning, closed, session, navigate } = setup();
    warning.set(true);
    TestBed.tick();

    closed.next('sign-out');
    await Promise.resolve();
    await Promise.resolve();

    expect(session.signOut).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith('/sign-in?reason=signed-out');
  });

  it('signs out for inactivity when the time runs out', async () => {
    const { options, session, dialogs, navigate } = setup();

    options()?.onTimeout();
    await Promise.resolve();
    await Promise.resolve();

    expect(session.signOut).toHaveBeenCalledOnce();
    expect(session.expire).toHaveBeenCalledWith('idle');
    expect(dialogs.closeAll).toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/sign-in?reason=idle');
  });

  it('stops the timer when the shell goes away', () => {
    const { idle } = setup();

    TestBed.resetTestingModule();

    expect(idle.stop).toHaveBeenCalled();
  });
});
