import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { CardPadding } from './card';
import { Card, CardFooter, CardMedia } from './card';

@Component({
  imports: [Card, CardMedia, CardFooter],
  template: `
    <article
      ab-card
      eyebrow="Current account · EUR"
      heading="Everyday"
      description="ES91 2100 0418 4502 0005 1332"
      meta="Opened 2026"
      [padding]="padding()"
      [flush]="flush()"
    >
      <ab-card-media><img alt="" width="10" height="10" /></ab-card-media>
      <p class="free">Free content</p>
      <ab-card-footer>Footer actions</ab-card-footer>
    </article>
    <a ab-card href="/accounts/1" heading="Savings" [arrow]="true"></a>
    <div ab-card [interactive]="true"></div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly padding = signal<CardPadding>('md');
  readonly flush = signal(false);
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const [article, link, div] = [...root.querySelectorAll('[ab-card]')] as HTMLElement[];
  return { fixture, host: fixture.componentInstance, article, link, div } as const;
}

describe('Card', () => {
  it('composes media, head, title, description, content, meta and footer in order', async () => {
    const { article } = await render();
    const children = [...(article?.children ?? [])].map((child) => child.className);

    expect(article?.classList).toContain('al-card');
    expect(children).toEqual(['al-card__media', 'al-card__body', 'al-card__footer']);
    const body = article?.querySelector('.al-card__body') as HTMLElement;
    expect([...body.children].map((child) => child.className)).toEqual([
      'al-card__head',
      'al-card__title',
      'al-card__desc',
      'free',
      'al-card__meta',
    ]);
    expect(body.querySelector('.al-card__eyebrow')?.textContent?.trim()).toBe(
      'Current account · EUR',
    );
    expect(body.querySelector('.al-card__title')?.textContent?.trim()).toBe('Everyday');
  });

  it('is static by default and interactive when it is a link or asked to be', async () => {
    const { article, link, div } = await render();

    expect(article?.classList).not.toContain('al-card--interactive');
    expect(link?.classList).toContain('al-card--interactive');
    expect(div?.classList).toContain('al-card--interactive');
  });

  it('draws the brand arrow in the head of linked cards', async () => {
    const { link } = await render();

    expect(link?.querySelector('.al-card__head .al-card__arrow')?.getAttribute('data-icon')).toBe(
      'arrow-up-right',
    );
  });

  it('omits the head when there is neither eyebrow nor arrow', async () => {
    const { div } = await render();

    expect(div?.querySelector('.al-card__head')).toBeNull();
    expect(div?.querySelector('.al-card__title')).toBeNull();
  });

  it('maps padding and flush to modifiers', async () => {
    const { article, host, fixture } = await render();

    host.padding.set('lg');
    host.flush.set(true);
    await fixture.whenStable();

    expect(article?.classList).toContain('al-card--pad-lg');
    expect(article?.classList).toContain('al-card--flush');
  });
});
