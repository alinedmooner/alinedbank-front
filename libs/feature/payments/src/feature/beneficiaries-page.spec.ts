import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { ApiError } from '@ab/shared/data-access';
import { MARKET, SPAIN } from '@ab/shared/market';
import { DialogService, ToastStore } from '@ab/shared/ui';
import { Subject } from 'rxjs';
import type { Beneficiary, BeneficiaryDraft } from '../data-access/payment';
import type { BeneficiariesStatus } from '../data-access/beneficiaries-store';
import { BeneficiariesStore } from '../data-access/beneficiaries-store';
import { LUCIA } from '../testing/fixtures';
import { BeneficiariesPage } from './beneficiaries-page';

async function render(items: Beneficiary[] = [LUCIA]) {
  const closed = new Subject<boolean | undefined>();
  const store = {
    beneficiaries: signal<readonly Beneficiary[]>(items),
    status: signal<BeneficiariesStatus>('loaded'),
    error: signal<ApiError | null>(null),
    load: vi.fn<() => Promise<void>>(() => Promise.resolve()),
    add: vi.fn<(draft: BeneficiaryDraft) => Promise<Beneficiary | null>>(() =>
      Promise.resolve(LUCIA),
    ),
    remove: vi.fn<(id: string) => Promise<boolean>>(() => Promise.resolve(true)),
  };
  const dialogs = {
    open: vi.fn<(component: unknown, options: unknown) => { closed: Subject<boolean | undefined> }>(
      () => ({ closed }),
    ),
  };
  const toasts = { show: vi.fn<(options: { title: string }) => number>(() => 1) };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: BeneficiariesStore, useValue: store },
      { provide: DialogService, useValue: dialogs },
      { provide: ToastStore, useValue: toasts },
      { provide: MARKET, useValue: SPAIN },
    ],
  });
  const fixture = TestBed.createComponent(BeneficiariesPage);
  await fixture.whenStable();
  return { root: fixture.nativeElement as HTMLElement, store, dialogs, toasts, closed, fixture };
}

describe('BeneficiariesPage', () => {
  it('lists the payees with their account and the verified holder name', async () => {
    const { root, store } = await render();
    const item = root.querySelector('li') as HTMLElement;

    expect(store.load).toHaveBeenCalled();
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Payees');
    expect(item.textContent).toContain('Lucía Martín');
    expect(item.textContent).toContain('ES12 0081 0200 2500 0123 4567');
    expect(item.textContent).toContain('Lucía Martín Ruiz');
  });

  it('starts a transfer to a payee', async () => {
    const { root } = await render();

    expect(root.querySelector('li a[href="/payments?beneficiary=ben_lucia"]')).not.toBeNull();
  });

  it('asks before deleting, then deletes and confirms', async () => {
    const { root, store, dialogs, closed, toasts, fixture } = await render();

    (root.querySelector('[data-test="delete"]') as HTMLButtonElement).click();
    expect(dialogs.open).toHaveBeenCalledWith(expect.anything(), {
      data: { name: 'Lucía Martín' },
    });
    closed.next(true);
    await fixture.whenStable();

    expect(store.remove).toHaveBeenCalledWith('ben_lucia');
    expect(toasts.show).toHaveBeenCalledWith(expect.objectContaining({ title: 'Payee deleted.' }));
  });

  it('keeps the payee when the customer changes their mind', async () => {
    const { root, store, closed, fixture } = await render();

    (root.querySelector('[data-test="delete"]') as HTMLButtonElement).click();
    closed.next(false);
    await fixture.whenStable();

    expect(store.remove).not.toHaveBeenCalled();
  });

  it('says when there are no payees yet', async () => {
    const { root } = await render([]);

    expect(root.querySelector('[data-test="empty"]')?.textContent?.trim()).toBe(
      'You have no saved payees yet.',
    );
  });
});
