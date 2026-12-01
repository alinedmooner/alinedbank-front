import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tag } from './tag';

@Component({
  imports: [Tag],
  template: `
    <button ab-tag [selected]="selected()" (click)="selected.set(!selected())">Groceries</button>
    <span
      ab-tag
      [removable]="true"
      removeLabel="Remove Groceries filter"
      (removed)="removed = removed + 1"
      >Groceries</span
    >
    <span ab-tag icon="check" size="sm">Verified</span>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly selected = signal(false);
  removed = 0;
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const [toggle, removable, small] = [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll('[ab-tag]'),
  ] as HTMLElement[];
  return { fixture, host: fixture.componentInstance, toggle, removable, small } as const;
}

describe('Tag', () => {
  it('renders the label in a pill', async () => {
    const { removable } = await render();

    expect(removable?.classList).toContain('al-tag');
    expect(removable?.querySelector('.al-tag__label')?.textContent?.trim()).toBe('Groceries');
  });

  it('acts as a toggle button with aria-pressed when applied to a button', async () => {
    const { toggle, fixture } = await render();

    expect(toggle?.classList).toContain('al-tag--clickable');
    expect(toggle?.getAttribute('type')).toBe('button');
    expect(toggle?.getAttribute('aria-pressed')).toBe('false');

    toggle?.click();
    await fixture.whenStable();

    expect(toggle?.getAttribute('aria-pressed')).toBe('true');
    expect(toggle?.classList).toContain('al-tag--selected');
  });

  it('offers a labelled remove button that emits removed', async () => {
    const { removable, host } = await render();
    const remove = removable?.querySelector('button.al-tag__remove') as HTMLButtonElement;

    expect(removable?.classList).toContain('al-tag--removable');
    expect(remove.type).toBe('button');
    expect(remove.getAttribute('aria-label')).toBe('Remove Groceries filter');

    remove.click();
    expect(host.removed).toBe(1);
  });

  it('supports a leading icon and the small size', async () => {
    const { small } = await render();

    expect(small?.classList).toContain('al-tag--sm');
    expect(small?.querySelector('svg')?.getAttribute('data-icon')).toBe('check');
    expect(small?.querySelector('svg')?.getAttribute('width')).toBe('12');
  });
});
