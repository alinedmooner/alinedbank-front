import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AccountsStore } from '@ab/feature/accounts';
import type { Payment } from '../data-access/payment';
import { PaymentsApi } from '../data-access/payments-api';
import { payment } from '../testing/fixtures';
import { PaymentStatusPage } from './payment-status-page';

async function render(sequence: Payment[]) {
  vi.useFakeTimers();
  const get = vi.fn<(id: string) => Promise<Payment>>();
  for (const item of sequence) {
    get.mockResolvedValueOnce(item);
  }
  get.mockResolvedValue(sequence.at(-1) as Payment);
  const accounts = {
    load: vi.fn<(options?: { force?: boolean }) => Promise<void>>(() => Promise.resolve()),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: PaymentsApi, useValue: { get } },
      { provide: AccountsStore, useValue: accounts },
    ],
  });
  const fixture = TestBed.createComponent(PaymentStatusPage);
  fixture.componentRef.setInput('paymentId', 'pay_1');
  await vi.advanceTimersByTimeAsync(0);
  TestBed.tick();
  return { fixture, root: fixture.nativeElement as HTMLElement, get, accounts };
}

describe('PaymentStatusPage', () => {
  afterEach(() => vi.useRealTimers());

  it('follows the payment until it settles, then refreshes the balances', async () => {
    const { root, get, accounts } = await render([
      payment({ status: 'submitted', authorisation: null }),
      payment({ status: 'settled', authorisation: null, settledAt: '2026-12-01T10:00:03Z' }),
    ]);

    expect(root.querySelector('ab-badge')?.textContent?.trim()).toBe('Sending');
    await vi.advanceTimersByTimeAsync(2000);
    TestBed.tick();

    expect(get).toHaveBeenCalledTimes(2);
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Money sent');
    expect(root.querySelector('ab-badge')?.textContent?.trim()).toBe('Sent');
    expect(accounts.load).toHaveBeenCalledWith({ force: true });

    await vi.advanceTimersByTimeAsync(10_000);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it('explains a rejection', async () => {
    const { root } = await render([
      payment({
        status: 'rejected',
        authorisation: null,
        rejectionReason: 'The account is closed.',
      }),
    ]);

    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Transfer not sent');
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('The account is closed.');
  });

  it('summarises the transfer', async () => {
    const { root } = await render([payment({ status: 'settled', authorisation: null })]);
    const terms = [...root.querySelectorAll('dt')].map((term) => term.textContent?.trim());

    expect(terms).toEqual(['To', 'Account', 'Amount', 'Concept', 'Reference']);
  });
});
