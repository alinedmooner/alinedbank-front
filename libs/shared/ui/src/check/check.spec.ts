import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { Checkbox } from './checkbox';
import { Radio } from './radio';
import { Switch } from './switch';

@Component({
  imports: [Checkbox, Radio, Switch, FormField],
  template: `
    <label ab-checkbox description="We send one email per statement.">
      <input type="checkbox" [formField]="settings.statements" />
      Email my statements
    </label>
    <label ab-radio><input type="radio" name="speed" value="instant" /> Instant transfer</label>
    <label ab-switch [size]="switchSize()">
      <input type="checkbox" [formField]="settings.notifications" />
      Payment notifications
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly model = signal({ statements: false, notifications: true });
  readonly settings = form(this.model);
  readonly switchSize = signal<'sm' | 'md'>('md');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    host: fixture.componentInstance,
    checkbox: root.querySelector('[ab-checkbox]') as HTMLLabelElement,
    radio: root.querySelector('[ab-radio]') as HTMLLabelElement,
    toggle: root.querySelector('[ab-switch]') as HTMLLabelElement,
  };
}

describe('Checkbox', () => {
  it('renders the design system box after the native input, then label and description', async () => {
    const { checkbox } = await render();
    const [input, box, label, description] = [...checkbox.children];

    expect(checkbox.classList).toContain('al-check');
    expect(input?.tagName).toBe('INPUT');
    expect(box?.classList).toContain('al-check__box');
    expect(box?.getAttribute('aria-hidden')).toBe('true');
    expect(box?.querySelector('svg')?.getAttribute('data-icon')).toBe('check');
    expect(label?.classList).toContain('al-check__label');
    expect(label?.textContent?.trim()).toBe('Email my statements');
    expect(description?.textContent?.trim()).toBe('We send one email per statement.');
  });

  it('writes the checked state to the bound form field', async () => {
    const { checkbox, host } = await render();

    (checkbox.querySelector('input') as HTMLInputElement).click();

    expect(host.model().statements).toBe(true);
  });
});

describe('Radio', () => {
  it('renders the round box with a dot', async () => {
    const { radio } = await render();

    expect(radio.classList).toContain('al-check');
    expect(radio.classList).toContain('al-check--radio');
    expect(radio.querySelector('.al-check__box .al-check__dot')).not.toBeNull();
    expect(radio.querySelector('.al-check__label')?.textContent?.trim()).toBe('Instant transfer');
  });
});

describe('Switch', () => {
  it('gives the native checkbox the switch role and draws the track', async () => {
    const { toggle } = await render();
    const input = toggle.querySelector('input') as HTMLInputElement;

    expect(toggle.classList).toContain('al-switch');
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.nextElementSibling?.classList).toContain('al-switch__track');
    expect(toggle.querySelector('.al-switch__thumb')).not.toBeNull();
    expect(toggle.querySelector('.al-switch__label')?.textContent?.trim()).toBe(
      'Payment notifications',
    );
  });

  it('reflects and updates the bound form field', async () => {
    const { toggle, host } = await render();
    const input = toggle.querySelector('input') as HTMLInputElement;

    expect(input.checked).toBe(true);
    input.click();
    expect(host.model().notifications).toBe(false);
  });

  it('supports the small size', async () => {
    const { toggle, host, fixture } = await render();

    host.switchSize.set('sm');
    await fixture.whenStable();

    expect(toggle.classList).toContain('al-switch--sm');
  });
});
