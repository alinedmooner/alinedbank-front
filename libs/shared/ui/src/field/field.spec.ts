import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { Euro } from 'lucide';
import { provideIcons } from '../icon/icon-registry';
import { Control } from './control';
import { Field } from './field';

@Component({
  imports: [Field, Control, FormField],
  template: `
    <ab-field label="Reference" hint="Shown to the recipient." [optional]="true">
      <input abControl id="reference" />
    </ab-field>
    <ab-field label="Beneficiary name" [state]="transfer.name" [error]="forcedError()">
      <input abControl [formField]="transfer.name" />
    </ab-field>
    <ab-field label="Amount" prefixIcon="euro" suffix="EUR">
      <input abControl inputmode="decimal" />
    </ab-field>
    <ab-field label="Account">
      <select abControl>
        <option value="a">Current account</option>
      </select>
    </ab-field>
    <ab-field label="Concept">
      <textarea abControl rows="3"></textarea>
    </ab-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly model = signal({ name: '' });
  readonly transfer = form(this.model, (path) => {
    required(path.name, { message: 'Enter the beneficiary name.' });
  });
  readonly forcedError = signal<string | undefined>(undefined);
}

async function render() {
  TestBed.configureTestingModule({ providers: [provideIcons({ Euro })] });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const fields = [...root.querySelectorAll('ab-field')] as HTMLElement[];
  return { fixture, host: fixture.componentInstance, fields };
}

function parts(field: HTMLElement) {
  return {
    label: field.querySelector('label') as HTMLLabelElement,
    control: field.querySelector('input, select, textarea') as HTMLElement,
    wrapper: field.querySelector('.al-control') as HTMLElement,
    help: field.querySelector('.al-field__help') as HTMLElement | null,
  };
}

describe('Field', () => {
  it('links the label to the projected control', async () => {
    const { fields } = await render();
    const { label, control, wrapper } = parts(fields[1] as HTMLElement);

    expect(fields[1]?.classList).toContain('al-field');
    expect(label.classList).toContain('al-field__label');
    expect(label.textContent?.trim()).toBe('Beneficiary name');
    expect(control.id).not.toBe('');
    expect(label.htmlFor).toBe(control.id);
    expect(wrapper.contains(control)).toBe(true);
  });

  it('keeps an id set on the control', async () => {
    const { fields } = await render();
    const { label, control } = parts(fields[0] as HTMLElement);

    expect(control.id).toBe('reference');
    expect(label.htmlFor).toBe('reference');
  });

  it('marks optional fields and describes the control with the hint', async () => {
    const { fields } = await render();
    const { label, control, help } = parts(fields[0] as HTMLElement);

    expect(label.querySelector('small')?.textContent?.trim()).toBe('Optional');
    expect(help?.textContent?.trim()).toBe('Shown to the recipient.');
    expect(control.getAttribute('aria-describedby')).toBe(help?.id);
  });

  it('shows the first validation error only after the field is touched', async () => {
    const { fields, fixture } = await render();
    const field = fields[1] as HTMLElement;

    expect(parts(field).help).toBeNull();
    expect(parts(field).control.getAttribute('aria-invalid')).toBeNull();

    parts(field).control.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    const { help, control, wrapper } = parts(field);
    expect(help?.textContent?.trim()).toBe('Enter the beneficiary name.');
    expect(help?.getAttribute('role')).toBe('alert');
    expect(help?.classList).toContain('al-field__help--error');
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-describedby')).toBe(help?.id);
    expect(wrapper.classList).toContain('al-control--error');
  });

  it('clears the error once the value is valid', async () => {
    const { fields, fixture } = await render();
    const { control } = parts(fields[1] as HTMLElement);

    control.dispatchEvent(new Event('blur'));
    (control as HTMLInputElement).value = 'Ana López';
    control.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(parts(fields[1] as HTMLElement).help).toBeNull();
    expect(control.getAttribute('aria-invalid')).toBeNull();
  });

  it('shows an explicit error regardless of the form state', async () => {
    const { fields, host, fixture } = await render();

    host.forcedError.set('This account cannot receive transfers.');
    await fixture.whenStable();

    expect(parts(fields[1] as HTMLElement).help?.textContent?.trim()).toBe(
      'This account cannot receive transfers.',
    );
  });

  it('renders a prefix icon and a suffix text as affixes', async () => {
    const { fields } = await render();
    const affixes = [...(fields[2] as HTMLElement).querySelectorAll('.al-control__affix')];

    expect(affixes).toHaveLength(2);
    expect(affixes[0]?.querySelector('svg')?.getAttribute('data-icon')).toBe('euro');
    expect(affixes[1]?.textContent?.trim()).toBe('EUR');
  });

  it('adapts the wrapper to selects and text areas', async () => {
    const { fields } = await render();
    const select = parts(fields[3] as HTMLElement).wrapper;
    const textarea = parts(fields[4] as HTMLElement).wrapper;

    expect(select.classList).toContain('al-control--select');
    expect(select.querySelector('.al-control__chevron')?.getAttribute('data-icon')).toBe(
      'chevron-down',
    );
    expect(textarea.classList).toContain('al-control--multiline');
  });
});
