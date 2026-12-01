import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '@ab/shared/data-access';
import type { AuthorisationInput } from '../data-access/payment';
import { PASSKEYS_AVAILABLE } from '../data-access/passkey-client';
import { payment } from '../testing/fixtures';
import { ScaChallenge } from './sca-challenge';

async function render(error: ApiError | null = null) {
  TestBed.configureTestingModule({
    providers: [
      { provide: LOCALE_ID, useValue: 'en-GB' },
      { provide: PASSKEYS_AVAILABLE, useValue: true },
    ],
  });
  const fixture = TestBed.createComponent(ScaChallenge);
  const challenge = payment().authorisation;
  fixture.componentRef.setInput('authorisation', challenge);
  fixture.componentRef.setInput('serverError', error);
  const confirmed: AuthorisationInput[] = [];
  fixture.componentInstance.confirm.subscribe((input) => confirmed.push(input));
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const code = root.querySelector('input[autocomplete="one-time-code"]') as HTMLInputElement;
  const submit = async (value: string) => {
    code.value = value;
    code.dispatchEvent(new Event('input'));
    (root.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };
  return { root, code, submit, confirmed };
}

describe('ScaChallenge', () => {
  it('states exactly what the customer is confirming (dynamic linking)', async () => {
    const { root } = await render();

    expect(root.querySelector('[data-test="linking"]')?.textContent?.trim()).toBe(
      'Confirm sending €25.00 to Lucía Martín.',
    );
    expect(root.textContent).toContain('•••• 4321');
  });

  it('asks for a six-digit code with the one-time-code hints', async () => {
    const { code } = await render();

    expect(code.getAttribute('inputmode')).toBe('numeric');
    expect(code.getAttribute('autocomplete')).toBe('one-time-code');
  });

  it('only sends a six-digit code', async () => {
    const { submit, confirmed, root } = await render();

    await submit('12345');
    expect(confirmed).toEqual([]);
    expect(root.querySelector('.al-field__help--error')?.textContent?.trim()).toBe(
      'Enter the 6-digit code.',
    );

    await submit('123456');
    expect(confirmed).toEqual([{ method: 'otp', otp: '123456' }]);
  });

  it('shows the error the bank returned for the code', async () => {
    const { root } = await render(
      new ApiError('problem', 422, {
        title: 'That code is not right.',
        status: 422,
        errors: [
          {
            field: 'otp',
            code: 'invalid_code',
            message: 'That code is not right. 2 attempts left.',
          },
        ],
      }),
    );

    expect(root.querySelector('.al-field__help--error')?.textContent?.trim()).toBe(
      'That code is not right. 2 attempts left.',
    );
  });

  it('offers a passkey when the payment allows it and the browser supports it', async () => {
    const { root } = await render();

    expect(root.querySelector('[data-test="passkey"]')).not.toBeNull();
  });
});
