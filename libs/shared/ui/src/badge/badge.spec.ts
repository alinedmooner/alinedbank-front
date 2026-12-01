import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { BadgeTone, BadgeVariant } from './badge';
import { Badge } from './badge';

@Component({
  imports: [Badge],
  template: `<ab-badge
    [tone]="tone()"
    [variant]="variant()"
    [dot]="dot()"
    [live]="live()"
    [mono]="mono()"
    [size]="size()"
    >Settled</ab-badge
  >`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly tone = signal<BadgeTone>('neutral');
  readonly variant = signal<BadgeVariant>('soft');
  readonly dot = signal(false);
  readonly live = signal(false);
  readonly mono = signal(false);
  readonly size = signal<'sm' | 'md'>('md');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const badge = (fixture.nativeElement as HTMLElement).querySelector('ab-badge') as HTMLElement;
  return { fixture, host: fixture.componentInstance, badge };
}

describe('Badge', () => {
  it('renders a neutral soft badge whose text carries the meaning', async () => {
    const { badge } = await render();

    expect([...badge.classList].toSorted()).toEqual([
      'al-badge',
      'al-badge--neutral',
      'al-badge--soft',
    ]);
    expect(badge.querySelector('.al-badge__label')?.textContent?.trim()).toBe('Settled');
    expect(badge.querySelector('.al-badge__dot')).toBeNull();
  });

  it('maps tone, variant, size and mono to modifiers', async () => {
    const { badge, host, fixture } = await render();

    host.tone.set('success');
    host.variant.set('solid');
    host.size.set('sm');
    host.mono.set(true);
    await fixture.whenStable();

    for (const modifier of ['success', 'solid', 'sm', 'mono']) {
      expect(badge.classList).toContain(`al-badge--${modifier}`);
    }
  });

  it('adds a decorative dot, and a pulsing one when live', async () => {
    const { badge, host, fixture } = await render();

    host.dot.set(true);
    await fixture.whenStable();
    expect(badge.querySelector('.al-badge__dot')?.getAttribute('aria-hidden')).toBe('true');

    host.dot.set(false);
    host.live.set(true);
    await fixture.whenStable();
    expect(badge.querySelector('.al-badge__dot')).not.toBeNull();
    expect(badge.classList).toContain('al-badge--live');
  });
});
