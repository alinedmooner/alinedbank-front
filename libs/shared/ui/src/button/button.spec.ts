import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ArrowRight, Plus } from 'lucide';
import { provideIcons } from '../icon/icon-registry';
import type { ButtonSize, ButtonVariant } from './button';
import { Button } from './button';

@Component({
  imports: [Button],
  template: `
    <button
      ab-button
      type="submit"
      [variant]="variant()"
      [size]="size()"
      [icon]="icon()"
      [iconPosition]="iconPosition()"
      [loading]="loading()"
      [fullWidth]="fullWidth()"
      [disabled]="disabled()"
    >
      Send money
    </button>
    <a ab-button variant="link" icon="arrow-right" iconPosition="right" href="/accounts">
      All accounts
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly variant = signal<ButtonVariant>('primary');
  readonly size = signal<ButtonSize>('md');
  readonly icon = signal<string | undefined>(undefined);
  readonly iconPosition = signal<'left' | 'right'>('left');
  readonly loading = signal(false);
  readonly fullWidth = signal(false);
  readonly disabled = signal(false);
}

async function render() {
  TestBed.configureTestingModule({ providers: [provideIcons({ ArrowRight, Plus })] });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    button: root.querySelector('button') as HTMLButtonElement,
    link: root.querySelector('a') as HTMLAnchorElement,
  };
}

describe('Button', () => {
  it('keeps the native element and its attributes', async () => {
    const { button, link } = await render();

    expect(button.type).toBe('submit');
    expect(link.getAttribute('href')).toBe('/accounts');
  });

  it('applies the primary medium design system classes by default', async () => {
    const { button } = await render();

    expect([...button.classList].toSorted()).toEqual(['al-btn', 'al-btn--primary']);
    expect(button.querySelector('.al-btn__label')?.textContent?.trim()).toBe('Send money');
  });

  it('maps variant, size and full width to modifier classes', async () => {
    const { button, host, fixture } = await render();

    host.variant.set('secondary');
    host.size.set('lg');
    host.fullWidth.set(true);
    await fixture.whenStable();

    expect(button.classList).toContain('al-btn--secondary');
    expect(button.classList).toContain('al-btn--lg');
    expect(button.classList).toContain('al-btn--full');
    expect(button.classList).not.toContain('al-btn--primary');
  });

  it('places a decorative icon before or after the label', async () => {
    const { button, link, host, fixture } = await render();

    host.icon.set('plus');
    await fixture.whenStable();

    const lead = button.firstElementChild as SVGElement;
    expect(lead.classList).toContain('al-icon--lead');
    expect(lead.getAttribute('data-icon')).toBe('plus');
    const trail = link.lastElementChild as SVGElement;
    expect(trail.classList).toContain('al-icon--trail');
    expect(trail.getAttribute('data-icon')).toBe('arrow-right');
  });

  it('shows the loader, disables the button and marks it busy while loading', async () => {
    const { button, host, fixture } = await render();

    host.icon.set('plus');
    host.loading.set(true);
    await fixture.whenStable();

    expect(button.querySelector('.al-loader')?.getAttribute('aria-hidden')).toBe('true');
    expect(button.querySelector('[role="status"]')).toBeNull();
    expect(button.querySelector('[data-icon="plus"]')).toBeNull();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('honours the native disabled state', async () => {
    const { button, host, fixture } = await render();

    host.disabled.set(true);
    await fixture.whenStable();

    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBeNull();
  });
});
