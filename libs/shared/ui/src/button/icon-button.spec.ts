import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Copy, X } from 'lucide';
import { provideIcons } from '../icon/icon-registry';
import type { ButtonSize } from './button';
import { IconButton } from './icon-button';

@Component({
  imports: [IconButton],
  template: `
    <button ab-icon-button icon="x" label="Close" [size]="size()" [loading]="loading()"></button>
    <a ab-icon-button icon="copy" label="Copy IBAN" variant="secondary" href="#iban"></a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly size = signal<ButtonSize>('md');
  readonly loading = signal(false);
}

async function render() {
  TestBed.configureTestingModule({ providers: [provideIcons({ Copy, X })] });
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

describe('IconButton', () => {
  it('uses the label as accessible name and tooltip', async () => {
    const { button, link } = await render();

    expect(button.getAttribute('aria-label')).toBe('Close');
    expect(button.getAttribute('title')).toBe('Close');
    expect(link.getAttribute('aria-label')).toBe('Copy IBAN');
  });

  it('defaults to a ghost square button with an 18px icon and type button', async () => {
    const { button } = await render();

    expect([...button.classList].toSorted()).toEqual(['al-btn', 'al-btn--ghost', 'al-btn--icon']);
    expect(button.type).toBe('button');
    const icon = button.querySelector('svg') as SVGElement;
    expect(icon.getAttribute('data-icon')).toBe('x');
    expect(icon.getAttribute('width')).toBe('18');
  });

  it('scales the icon with the size', async () => {
    const { button, host, fixture } = await render();

    host.size.set('sm');
    await fixture.whenStable();

    expect(button.classList).toContain('al-btn--sm');
    expect(button.querySelector('svg')?.getAttribute('width')).toBe('16');
  });

  it('swaps the icon for the loader and disables itself while loading', async () => {
    const { button, host, fixture } = await render();

    host.loading.set(true);
    await fixture.whenStable();

    expect(button.querySelector('.al-loader')).not.toBeNull();
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-busy')).toBe('true');
  });

  it('applies the requested variant', async () => {
    const { link } = await render();

    expect(link.classList).toContain('al-btn--secondary');
  });
});
