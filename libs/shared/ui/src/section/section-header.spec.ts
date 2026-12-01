import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { SectionLevel, SectionSize } from './section-header';
import { SectionAction, SectionHeader } from './section-header';

@Component({
  imports: [SectionHeader, SectionAction],
  template: `
    <section
      ab-section
      index="02"
      label="Accounts"
      heading="Your accounts"
      description="Balances update in real time."
      [level]="level()"
      [size]="size()"
      [hairline]="hairline()"
    >
      <ul class="list"></ul>
      <ab-section-action><a href="/accounts">All accounts</a></ab-section-action>
    </section>
    <section ab-section heading="Without index"></section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly level = signal<SectionLevel>(2);
  readonly size = signal<SectionSize>('md');
  readonly hairline = signal(false);
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const [full, bare] = [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll('[ab-section]'),
  ] as HTMLElement[];
  return { fixture, host: fixture.componentInstance, full, bare } as const;
}

describe('SectionHeader', () => {
  it('renders the rule, mono index and label, title, description, content and action', async () => {
    const { full } = await render();

    expect(full?.classList).toContain('al-section');
    expect(full?.querySelector('.al-section__index b')?.textContent).toBe('02');
    expect(full?.querySelector('.al-section__label')?.textContent).toBe('Accounts');
    const main = full?.querySelector('.al-section__main') as HTMLElement;
    expect(main.querySelector('h2.al-section__title')?.textContent?.trim()).toBe('Your accounts');
    expect(main.querySelector('p.al-section__desc')?.textContent?.trim()).toBe(
      'Balances update in real time.',
    );
    expect(main.querySelector('ul.list')).not.toBeNull();
    expect(full?.querySelector('ab-section-action')?.classList).toContain('al-section__action');
  });

  it('labels the section with its title', async () => {
    const { full } = await render();
    const title = full?.querySelector('.al-section__title') as HTMLElement;

    expect(full?.getAttribute('aria-labelledby')).toBe(title.id);
  });

  it('can use a third-level heading', async () => {
    const { full, host, fixture } = await render();

    host.level.set(3);
    await fixture.whenStable();

    expect(full?.querySelector('h3.al-section__title')).not.toBeNull();
    expect(full?.querySelector('h2')).toBeNull();
  });

  it('omits the index column when there is neither index nor label', async () => {
    const { bare } = await render();

    expect(bare?.querySelector('.al-section__index')).toBeNull();
  });

  it('maps size and hairline to modifiers', async () => {
    const { full, host, fixture } = await render();

    host.size.set('lg');
    host.hairline.set(true);
    await fixture.whenStable();

    expect(full?.classList).toContain('al-section--lg');
    expect(full?.classList).toContain('al-section--hairline');
  });
});
