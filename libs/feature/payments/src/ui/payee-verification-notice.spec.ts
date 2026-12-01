import { TestBed } from '@angular/core/testing';
import type { PayeeVerification } from '../data-access/payment';
import { PayeeVerificationNotice } from './payee-verification-notice';

async function render(verification: PayeeVerification) {
  const fixture = TestBed.createComponent(PayeeVerificationNotice);
  fixture.componentRef.setInput('verification', verification);
  fixture.componentRef.setInput('typedName', 'Lucía Martín');
  let adopted = 0;
  const acknowledged: boolean[] = [];
  fixture.componentInstance.useMatchedName.subscribe(() => adopted++);
  fixture.componentInstance.acknowledgedChange.subscribe((value) => acknowledged.push(value));
  await fixture.whenStable();
  return {
    root: fixture.nativeElement as HTMLElement,
    adopted: () => adopted,
    acknowledged,
    fixture,
  };
}

describe('PayeeVerificationNotice', () => {
  it('confirms a match', async () => {
    const { root } = await render({ result: 'match', matchedName: null });

    expect(root.textContent).toContain('The name matches the account holder.');
  });

  it('offers the holder name on a close match', async () => {
    const { root, adopted } = await render({
      result: 'close-match',
      matchedName: 'Lucía Martín Ruiz',
    });

    expect(root.textContent).toContain('The account holder is Lucía Martín Ruiz.');
    (root.querySelector('button') as HTMLButtonElement).click();
    expect(adopted()).toBe(1);
  });

  it('warns on no match and asks the customer to acknowledge the risk', async () => {
    const { root, acknowledged, fixture } = await render({ result: 'no-match', matchedName: null });

    expect(root.querySelector('[role="alert"]')?.textContent).toContain(
      'The name does not match the account holder.',
    );
    (root.querySelector('input[type="checkbox"]') as HTMLInputElement).click();
    await fixture.whenStable();
    expect(acknowledged).toEqual([true]);
  });

  it('explains when the name could not be checked', async () => {
    const { root } = await render({ result: 'not-possible', matchedName: null });

    expect(root.textContent).toContain('We could not check the name');
  });
});
