import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastRegion } from './toast-region';
import { ToastStore } from './toast-store';

@Component({
  imports: [ToastRegion],
  template: `<ab-toast-region />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly toasts = inject(ToastStore);
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const region = (fixture.nativeElement as HTMLElement).querySelector(
    'ab-toast-region',
  ) as HTMLElement;
  return { fixture, store: fixture.componentInstance.toasts, region };
}

describe('Toasts', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders a polite live region in the bottom-right corner', async () => {
    const { region } = await render();

    expect(region.classList).toContain('al-toast-region');
    expect(region.classList).toContain('al-toast-region--bottom-right');
    expect(region.getAttribute('aria-live')).toBe('polite');
  });

  it('shows a toast with title, description, tone icon and dismiss button', async () => {
    const { store, region, fixture } = await render();

    store.show({ title: 'Transfer sent.', description: 'It arrives in seconds.', tone: 'success' });
    await fixture.whenStable();

    const toast = region.querySelector('.al-toast') as HTMLElement;
    expect(toast.classList).toContain('al-toast--success');
    expect(toast.getAttribute('role')).toBe('status');
    expect(toast.querySelector('.al-toast__title')?.textContent?.trim()).toBe('Transfer sent.');
    expect(toast.querySelector('.al-toast__desc')?.textContent?.trim()).toBe(
      'It arrives in seconds.',
    );
    expect(toast.querySelector('.al-toast__icon svg')?.getAttribute('data-icon')).toBe(
      'circle-check',
    );
    expect(toast.querySelector('.al-toast__close')?.getAttribute('aria-label')).toBe('Dismiss');
  });

  it('announces danger toasts assertively', async () => {
    const { store, region, fixture } = await render();

    store.show({ title: 'Transfer rejected.', tone: 'danger' });
    await fixture.whenStable();

    expect(region.querySelector('.al-toast')?.getAttribute('role')).toBe('alert');
  });

  it('dismisses automatically after the duration', async () => {
    const { store, region, fixture } = await render();

    store.show({ title: 'Copied.', duration: 3000 });
    await fixture.whenStable();
    expect(region.querySelectorAll('.al-toast')).toHaveLength(1);

    vi.advanceTimersByTime(3000);
    await fixture.whenStable();

    expect(region.querySelectorAll('.al-toast')).toHaveLength(0);
  });

  it('keeps toasts with a zero duration until dismissed', async () => {
    const { store, region, fixture } = await render();

    store.show({ title: 'Session expires soon.', duration: 0 });
    vi.advanceTimersByTime(60_000);
    await fixture.whenStable();
    expect(region.querySelectorAll('.al-toast')).toHaveLength(1);

    (region.querySelector('.al-toast__close') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(region.querySelectorAll('.al-toast')).toHaveLength(0);
  });

  it('runs the action and dismisses the toast', async () => {
    const { store, region, fixture } = await render();
    const undo = vi.fn<() => void>();

    store.show({ title: 'Beneficiary removed.', action: { label: 'Undo', run: undo } });
    await fixture.whenStable();
    const action = region.querySelector('.al-toast__action') as HTMLButtonElement;
    expect(action.textContent?.trim()).toBe('Undo');

    action.click();
    await fixture.whenStable();

    expect(undo).toHaveBeenCalledOnce();
    expect(region.querySelectorAll('.al-toast')).toHaveLength(0);
  });

  it('dismisses by id', async () => {
    const { store } = await render();

    const id = store.show({ title: 'Saved.' });
    store.dismiss(id);

    expect(store.toasts()).toHaveLength(0);
  });
});
