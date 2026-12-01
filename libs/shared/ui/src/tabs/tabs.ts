import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from '@angular/aria/tabs';

/** Visual style of a tab list: an underline under the selected tab, or a segmented control. */
export type TabsVariant = 'underline' | 'segmented';

/**
 * Container of a tabbed interface: one {@link TabList} and one {@link TabPanel} per tab.
 *
 * Behaviour (roles, roving focus, arrow keys, Home/End, selection, `aria-controls`) comes from
 * Angular Aria's tabs directives, composed as host directives; the components only add the
 * design system's styling.
 *
 * @pattern Compound component built on headless Angular Aria directives (host directive
 * composition).
 * @example
 * ```html
 * <ab-tabs>
 *   <div ab-tab-list aria-label="Account views" [(selectedTab)]="view">
 *     <button ab-tab value="transactions">Transactions</button>
 *     <button ab-tab value="statements">Statements</button>
 *   </div>
 *   <div ab-tab-panel value="transactions">…</div>
 *   <div ab-tab-panel value="statements">…</div>
 * </ab-tabs>
 * ```
 */
@Component({
  selector: 'ab-tabs',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host { display: block; }',
  hostDirectives: [AriaTabs],
})
export class Tabs {}

/**
 * The row of tabs. Two-way bind `selectedTab` to the selected tab's value. Give it an
 * `aria-label` that names the set of views.
 */
@Component({
  selector: 'div[ab-tab-list]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: AriaTabList,
      inputs: ['selectedTab', 'selectionMode', 'wrap'],
      outputs: ['selectedTabChange'],
    },
  ],
  host: { '[class]': 'classes()' },
})
export class TabList {
  /** Underline (default) or segmented control. */
  readonly variant = input<TabsVariant>('underline');

  /** Height: `sm` or `md` (default). */
  readonly size = input<'sm' | 'md'>('md');

  /** Design system classes for the current inputs. */
  protected readonly classes = computed(() =>
    [
      'al-tabs',
      this.variant() === 'segmented' ? 'al-tabs--segmented' : null,
      this.size() === 'sm' ? 'al-tabs--sm' : null,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

/**
 * One tab. `value` links it to the {@link TabPanel} with the same value; `count` shows a number
 * after the label (for example pending items).
 */
@Component({
  selector: 'button[ab-tab]',
  templateUrl: './tab-button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: AriaTab, inputs: ['value', 'disabled'] }],
  host: { class: 'al-tab', type: 'button' },
})
export class TabButton {
  /** Number shown after the label. */
  readonly count = input<number | undefined>(undefined);
}

/**
 * Content of one tab, shown while its tab is selected and hidden (and inert) otherwise.
 */
@Component({
  selector: 'div[ab-tab-panel], section[ab-tab-panel]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: AriaTabPanel, inputs: ['value'] }],
  host: { '[hidden]': '!panel.visible()' },
})
export class TabPanel {
  /** The Angular Aria panel this component styles. */
  protected readonly panel = inject(AriaTabPanel);
}
