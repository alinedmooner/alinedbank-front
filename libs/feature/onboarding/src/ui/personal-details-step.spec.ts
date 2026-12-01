import { TestBed } from '@angular/core/testing';
import { MARKET, SPAIN } from '@ab/shared/market';
import { ApiError } from '@ab/shared/data-access';
import type { PersonalDetailsForm } from '../data-access/onboarding';
import { DETAILS } from '../testing/fixtures';
import { PersonalDetailsStep } from './personal-details-step';

async function render(
  options: { initial?: PersonalDetailsForm | null; error?: ApiError | null } = {},
) {
  TestBed.configureTestingModule({ providers: [{ provide: MARKET, useValue: SPAIN }] });
  const fixture = TestBed.createComponent(PersonalDetailsStep);
  fixture.componentRef.setInput('initial', options.initial ?? null);
  fixture.componentRef.setInput('serverError', options.error ?? null);
  const saved: PersonalDetailsForm[] = [];
  fixture.componentInstance.save.subscribe((value) => saved.push(value));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const field = (label: string) => {
    const element = [...root.querySelectorAll('ab-field')].find((candidate) =>
      candidate.querySelector('label')?.textContent?.trim().startsWith(label),
    ) as HTMLElement;
    return {
      control: element.querySelector('input, select') as HTMLInputElement,
      error: () => element.querySelector('.al-field__help--error')?.textContent?.trim(),
    };
  };
  const type = async (label: string, value: string) => {
    const { control } = field(label);
    control.value = value;
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input'));
    control.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };
  const submit = async () => {
    (root.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  return { fixture, root, field, type, submit, saved };
}

describe('PersonalDetailsStep', () => {
  it('asks for name, birth date, nationality, tax id and address with labels', async () => {
    const { root } = await render();
    const labels = [...root.querySelectorAll('ab-field > label')].map((label) =>
      label.textContent?.trim().replace(/\s+/g, ' '),
    );

    expect(labels).toEqual([
      'First name',
      'Last names',
      'Date of birth',
      'Nationality',
      'DNI or NIE',
      'Address',
      'Floor, door Optional',
      'Postal code',
      'City',
      'Province Optional',
      'Country',
    ]);
  });

  it('shows what is missing when submitted empty, and does not save', async () => {
    const { field, submit, saved } = await render();

    await submit();

    expect(field('First name').error()).toBe('Enter your first name.');
    expect(field('DNI or NIE').error()).toBe('Enter your DNI or NIE.');
    expect(saved).toEqual([]);
  });

  it('checks the tax id with the market rules and the minimum age', async () => {
    const { field, type } = await render();

    await type('DNI or NIE', '12345678A');
    await type('Date of birth', '2015-01-01');

    expect(field('DNI or NIE').error()).toBe('Enter a valid DNI or NIE.');
    expect(field('Date of birth').error()).toBe('You must be 18 or older to open an account.');
  });

  it('saves the details once valid', async () => {
    const { submit, saved } = await render({ initial: DETAILS });

    await submit();

    expect(saved).toEqual([DETAILS]);
  });

  it('shows the errors the server found on its fields', async () => {
    const { field } = await render({
      initial: DETAILS,
      error: new ApiError('problem', 422, {
        title: 'Check the highlighted fields.',
        status: 422,
        errors: [
          { field: 'taxId', code: 'invalid_tax_id', message: 'This DNI is already registered.' },
        ],
      }),
    });

    expect(field('DNI or NIE').error()).toBe('This DNI is already registered.');
  });
});
