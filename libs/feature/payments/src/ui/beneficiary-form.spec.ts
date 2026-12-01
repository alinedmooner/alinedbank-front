import { TestBed } from '@angular/core/testing';
import { ApiError } from '@ab/shared/data-access';
import { MARKET, SPAIN } from '@ab/shared/market';
import type { BeneficiaryDraft } from '../data-access/payment';
import { BeneficiaryForm } from './beneficiary-form';

async function render(error: ApiError | null = null) {
  TestBed.configureTestingModule({ providers: [{ provide: MARKET, useValue: SPAIN }] });
  const fixture = TestBed.createComponent(BeneficiaryForm);
  fixture.componentRef.setInput('serverError', error);
  const saved: BeneficiaryDraft[] = [];
  fixture.componentInstance.save.subscribe((draft) => saved.push(draft));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const control = (label: string) =>
    [...root.querySelectorAll('ab-field')]
      .find((field) => field.querySelector('label')?.textContent?.trim().startsWith(label))
      ?.querySelector('input') as HTMLInputElement;
  const type = async (label: string, value: string) => {
    control(label).value = value;
    control(label).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const submit = async () => {
    (root.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const errors = () =>
    [...root.querySelectorAll('.al-field__help--error, [role="alert"]')].map((e) =>
      e.textContent?.trim(),
    );
  return { root, type, submit, saved, errors };
}

describe('BeneficiaryForm', () => {
  it('requires a name and a valid account number', async () => {
    const { type, submit, saved, errors } = await render();

    await type('IBAN', 'ES00 1234');
    await submit();

    expect(saved).toEqual([]);
    expect(errors()).toEqual(
      expect.arrayContaining(["Enter the payee's name.", 'Enter a valid IBAN.']),
    );
  });

  it('saves a valid payee', async () => {
    const { type, submit, saved } = await render();

    await type('Name', 'Carlos Pérez');
    await type('IBAN', 'ES81 0182 1234 5602 0156 7890');
    await submit();

    expect(saved).toEqual([
      {
        name: 'Carlos Pérez',
        identifier: { kind: 'iban', value: 'ES81 0182 1234 5602 0156 7890' },
      },
    ]);
  });

  it('shows why the bank refused it', async () => {
    const { errors } = await render(
      new ApiError('problem', 409, { title: 'You already saved this account.', status: 409 }),
    );

    expect(errors()).toContain('You already saved this account.');
  });
});
