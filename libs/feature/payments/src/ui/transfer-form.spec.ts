import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '@ab/shared/data-access';
import { MARKET, SPAIN } from '@ab/shared/market';
import type { AccountOption } from './transfer-form';
import { TransferForm } from './transfer-form';
import type { PaymentDraft } from '../data-access/payment';
import { LUCIA } from '../testing/fixtures';

const ACCOUNTS: AccountOption[] = [
  {
    id: 'acc_everyday',
    name: 'Everyday',
    currency: 'EUR',
    available: { amountMinor: 230_075, currency: 'EUR' },
  },
];

async function render(serverError: ApiError | null = null) {
  TestBed.configureTestingModule({
    providers: [
      { provide: MARKET, useValue: SPAIN },
      { provide: LOCALE_ID, useValue: 'es-ES' },
    ],
  });
  const fixture = TestBed.createComponent(TransferForm);
  fixture.componentRef.setInput('accounts', ACCOUNTS);
  fixture.componentRef.setInput('beneficiaries', [LUCIA]);
  fixture.componentRef.setInput('serverError', serverError);
  const reviewed: { draft: PaymentDraft; save: boolean }[] = [];
  fixture.componentInstance.review.subscribe((value) => reviewed.push(value));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const field = (label: string) =>
    [...root.querySelectorAll('ab-field')].find((candidate) =>
      candidate.querySelector('label')?.textContent?.trim().startsWith(label),
    ) as HTMLElement;
  const type = async (label: string, value: string) => {
    const control = field(label).querySelector('input, select') as HTMLInputElement;
    control.value = value;
    control.dispatchEvent(new Event(control.tagName === 'SELECT' ? 'change' : 'input'));
    control.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
  };
  const error = (label: string) =>
    field(label)?.querySelector('.al-field__help--error')?.textContent?.trim();
  const submit = async () => {
    (root.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  const choose = async (value: string) => {
    (root.querySelector(`[role="radiogroup"] input[value="${value}"]`) as HTMLInputElement).click();
    await fixture.whenStable();
  };
  return { fixture, root, type, error, submit, choose, reviewed, field };
}

describe('TransferForm', () => {
  it('shows the available balance of the source account', async () => {
    const { root } = await render();

    expect(root.querySelector('[data-test="available"]')?.textContent).toContain('2300,75');
  });

  it('sends to a saved beneficiary', async () => {
    const { type, submit, reviewed } = await render();

    await type('Amount', '25,00');
    await submit();

    expect(reviewed[0]?.draft).toMatchObject({
      debtorAccountId: 'acc_everyday',
      creditorName: 'Lucía Martín',
      beneficiaryId: 'ben_lucia',
      amount: { amountMinor: 2500, currency: 'EUR' },
      rail: 'sepa-instant',
    });
  });

  it("keeps the customer's choices when accounts or payees arrive late", async () => {
    const { fixture, root, type, submit, reviewed } = await render();
    (
      root.querySelector('.ab-transfer__payees input[value="ben_lucia"]') as HTMLInputElement
    )?.click();
    fixture.componentRef.setInput('beneficiaries', [
      { ...LUCIA, id: 'ben_carlos', name: 'Carlos Pérez' },
      LUCIA,
    ]);
    await fixture.whenStable();
    (
      root.querySelector('.ab-transfer__payees input[value="ben_lucia"]') as HTMLInputElement
    ).click();
    await type('Amount', '25');

    fixture.componentRef.setInput('accounts', [...ACCOUNTS]);
    fixture.componentRef.setInput('beneficiaries', [
      { ...LUCIA, id: 'ben_carlos', name: 'Carlos Pérez' },
      LUCIA,
    ]);
    await fixture.whenStable();
    await submit();

    expect(reviewed[0]?.draft.beneficiaryId).toBe('ben_lucia');
    expect(reviewed[0]?.draft.amount.amountMinor).toBe(2500);
  });

  it('preselects the payee the customer came for', async () => {
    const { fixture, submit, type, reviewed } = await render();
    fixture.componentRef.setInput('beneficiaries', [
      LUCIA,
      { ...LUCIA, id: 'ben_carlos', name: 'Carlos Pérez' },
    ]);
    fixture.componentRef.setInput('preselectedBeneficiaryId', 'ben_carlos');
    await fixture.whenStable();

    await type('Amount', '5');
    await submit();

    expect(reviewed[0]?.draft.beneficiaryId).toBe('ben_carlos');
  });

  it('validates a new payee with the market rules and can save it', async () => {
    const { choose, type, submit, error, reviewed, root, fixture } = await render();
    await choose('new');

    await type('Payee name', 'Carlos Pérez');
    await type('IBAN', 'ES81 0182 1234 5602 0156 7891');
    expect(error('IBAN')).toBe('Enter a valid IBAN.');

    await type('IBAN', 'ES81 0182 1234 5602 0156 7890');
    await type('Amount', '10');
    (root.querySelector('input[data-test="save-payee"]') as HTMLInputElement).click();
    await fixture.whenStable();
    await submit();

    expect(reviewed[0]?.draft.creditorIdentifier).toEqual({
      kind: 'iban',
      value: 'ES81 0182 1234 5602 0156 7890',
    });
    expect(reviewed[0]?.draft.beneficiaryId).toBeNull();
    expect(reviewed[0]?.save).toBe(true);
  });

  it.each([
    ['', 'Enter an amount.'],
    ['0', 'Enter an amount greater than zero.'],
    ['12,345', 'Enter a valid amount, for example 25,50.'],
    ['5000', 'This is more than your available balance.'],
  ])('rejects the amount "%s"', async (value, message) => {
    const { type, submit, error, reviewed } = await render();

    await type('Amount', value);
    await submit();

    expect(error('Amount')).toBe(message);
    expect(reviewed).toEqual([]);
  });

  it('shows the error the bank returned for the amount', async () => {
    const { error } = await render(
      new ApiError('problem', 422, {
        title: 'Not enough money in this account.',
        status: 422,
        errors: [
          {
            field: 'amount',
            code: 'insufficient_funds',
            message: 'This is more than your available balance.',
          },
        ],
      }),
    );

    expect(error('Amount')).toBe('This is more than your available balance.');
  });
});
