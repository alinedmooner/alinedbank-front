import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ArrowUpRight, Check } from 'lucide';
import { Icon } from './icon';
import { provideIcons } from './icon-registry';

@Component({
  imports: [Icon],
  template: `<svg ab-icon [name]="name()" [size]="size()" [title]="title()"></svg>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly name = signal('arrow-up-right');
  readonly size = signal(16);
  readonly title = signal<string | undefined>(undefined);
}

async function render() {
  TestBed.configureTestingModule({ providers: [provideIcons({ ArrowUpRight, Check })] });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const svg = (fixture.nativeElement as HTMLElement).querySelector('svg') as SVGSVGElement;
  return { fixture, svg, host: fixture.componentInstance };
}

describe('Icon', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws the registered Lucide icon with the design system stroke', async () => {
    const { svg } = await render();

    expect(svg.classList).toContain('al-icon');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('stroke-width')).toBe('1.5');
    expect(svg.getAttribute('data-icon')).toBe('arrow-up-right');
    const paths = [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d'));
    expect(paths).toEqual(['M7 7h10v10', 'M7 17 17 7']);
    expect(svg.querySelector('path')?.namespaceURI).toBe('http://www.w3.org/2000/svg');
  });

  it('is decorative by default', async () => {
    const { svg } = await render();

    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.querySelector('title')).toBeNull();
  });

  it('exposes an accessible name when a title is given', async () => {
    const { svg, host, fixture } = await render();

    host.title.set('Completed');
    await fixture.whenStable();

    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-hidden')).toBeNull();
    expect(svg.querySelector('title')?.textContent).toBe('Completed');
  });

  it('redraws when the name or size changes', async () => {
    const { svg, host, fixture } = await render();

    host.name.set('check');
    host.size.set(24);
    await fixture.whenStable();

    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('height')).toBe('24');
    expect([...svg.querySelectorAll('path')].map((path) => path.getAttribute('d'))).toEqual([
      'M20 6 9 17l-5-5',
    ]);
  });

  it('renders nothing and warns for an unregistered icon', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { svg, host, fixture } = await render();

    host.name.set('does-not-exist');
    await fixture.whenStable();

    expect(svg.querySelectorAll('path')).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('does-not-exist'));
  });
});

describe('Icon core set', () => {
  it('draws the icons the library itself needs without registration', async () => {
    @Component({
      imports: [Icon],
      template: `<svg ab-icon name="chevron-down"></svg>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class CoreHost {}

    const fixture = TestBed.createComponent(CoreHost);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelectorAll('path').length).toBeGreaterThan(
      0,
    );
  });
});
