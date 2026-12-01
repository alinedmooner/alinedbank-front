import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Tooltip } from './tooltip';

@Component({
  imports: [Tooltip],
  template: `
    <ab-tooltip text="Copy IBAN" shortcut="C" placement="bottom">
      <button type="button">Copy</button>
    </ab-tooltip>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {}

async function render() {
  const fixture = TestBed.createComponent(Host);
  TestBed.tick();
  const wrap = (fixture.nativeElement as HTMLElement).querySelector('ab-tooltip') as HTMLElement;
  return {
    fixture,
    wrap,
    trigger: wrap.querySelector('button') as HTMLButtonElement,
    tip: wrap.querySelector('[role="tooltip"]') as HTMLElement,
  };
}

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('describes the trigger with a hidden tooltip', async () => {
    const { wrap, trigger, tip } = await render();

    expect(wrap.classList).toContain('al-tooltip-wrap');
    expect(tip.classList).toContain('al-tooltip');
    expect(tip.classList).toContain('al-tooltip--bottom');
    expect(tip.classList).not.toContain('al-tooltip--open');
    expect(tip.textContent).toContain('Copy IBAN');
    expect(tip.querySelector('kbd')?.textContent).toBe('C');
    expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
  });

  it('opens after the delay on hover and closes on leave', async () => {
    const { wrap, tip } = await render();

    wrap.dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(299);
    TestBed.tick();
    expect(tip.classList).not.toContain('al-tooltip--open');

    vi.advanceTimersByTime(1);
    TestBed.tick();
    expect(tip.classList).toContain('al-tooltip--open');

    wrap.dispatchEvent(new MouseEvent('mouseleave'));
    TestBed.tick();
    expect(tip.classList).not.toContain('al-tooltip--open');
  });

  it('opens on keyboard focus and closes on Escape', async () => {
    const { trigger, tip } = await render();

    trigger.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    vi.advanceTimersByTime(300);
    TestBed.tick();
    expect(tip.classList).toContain('al-tooltip--open');

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    TestBed.tick();
    expect(tip.classList).not.toContain('al-tooltip--open');
  });
});
