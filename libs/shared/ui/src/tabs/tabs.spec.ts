import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TabButton, TabList, TabPanel, Tabs } from './tabs';

@Component({
  imports: [Tabs, TabList, TabButton, TabPanel],
  template: `
    <ab-tabs>
      <div
        ab-tab-list
        aria-label="Account views"
        [(selectedTab)]="selected"
        [variant]="variant()"
        [size]="size()"
      >
        <button ab-tab value="transactions" [count]="12">Transactions</button>
        <button ab-tab value="statements">Statements</button>
        <button ab-tab value="details" [disabled]="true">Details</button>
      </div>
      <div ab-tab-panel value="transactions">Transaction list</div>
      <div ab-tab-panel value="statements">Statement list</div>
      <div ab-tab-panel value="details">Account details</div>
    </ab-tabs>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly selected = signal<string | undefined>('transactions');
  readonly variant = signal<'underline' | 'segmented'>('underline');
  readonly size = signal<'sm' | 'md'>('md');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    list: root.querySelector('[ab-tab-list]') as HTMLElement,
    tabs: [...root.querySelectorAll('[ab-tab]')] as HTMLButtonElement[],
    panels: [...root.querySelectorAll('[ab-tab-panel]')] as HTMLElement[],
  };
}

describe('Tabs', () => {
  it('renders an accessible tab list with the design system classes', async () => {
    const { list, tabs } = await render();

    expect(list.getAttribute('role')).toBe('tablist');
    expect(list.classList).toContain('al-tabs');
    expect(tabs.map((tab) => tab.getAttribute('role'))).toEqual(['tab', 'tab', 'tab']);
    expect(tabs.every((tab) => tab.classList.contains('al-tab'))).toBe(true);
    expect(tabs.every((tab) => tab.type === 'button')).toBe(true);
  });

  it('marks the selected tab and shows only its panel', async () => {
    const { tabs, panels } = await render();

    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(panels.map((panel) => panel.hidden)).toEqual([false, true, true]);
    expect(panels[0]?.getAttribute('role')).toBe('tabpanel');
    expect(panels[0]?.getAttribute('aria-labelledby')).toBe(tabs[0]?.id);
  });

  it('selects a tab on click and updates the bound model', async () => {
    const { tabs, panels, host, fixture } = await render();

    tabs[1]?.click();
    await fixture.whenStable();

    expect(host.selected()).toBe('statements');
    expect(tabs[1]?.getAttribute('aria-selected')).toBe('true');
    expect(panels.map((panel) => panel.hidden)).toEqual([true, false, true]);
  });

  it('renders a count after the label', async () => {
    const { tabs } = await render();

    expect(tabs[0]?.querySelector('.al-tab__count')?.textContent?.trim()).toBe('12');
    expect(tabs[1]?.querySelector('.al-tab__count')).toBeNull();
  });

  it('supports the segmented variant and the small size', async () => {
    const { list, host, fixture } = await render();

    host.variant.set('segmented');
    host.size.set('sm');
    await fixture.whenStable();

    expect(list.classList).toContain('al-tabs--segmented');
    expect(list.classList).toContain('al-tabs--sm');
  });

  it('disables a tab', async () => {
    const { tabs } = await render();

    expect(tabs[2]?.getAttribute('aria-disabled')).toBe('true');
  });
});
