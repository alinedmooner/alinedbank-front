import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { SessionStatus } from '@ab/shared/auth';
import { SessionStore } from '@ab/shared/auth';
import type { Beneficiary, BeneficiaryDraft } from './payment';
import { BeneficiariesApi } from './beneficiaries-api';
import { BeneficiariesStore } from './beneficiaries-store';

const LUCIA: Beneficiary = {
  id: 'ben_1',
  name: 'Lucía Martín',
  identifier: {
    kind: 'iban',
    value: 'ES1200810200250001234567',
    display: 'ES12 0081 0200 2500 0123 4567',
  },
  verifiedName: null,
};

function setup() {
  const api = {
    list: vi.fn<() => Promise<Beneficiary[]>>(() => Promise.resolve([LUCIA])),
    create: vi.fn<(draft: BeneficiaryDraft) => Promise<Beneficiary>>((draft) =>
      Promise.resolve({ ...LUCIA, id: 'ben_2', name: draft.name }),
    ),
    remove: vi.fn<(id: string) => Promise<void>>(() => Promise.resolve()),
  };
  const status = signal<SessionStatus>('authenticated');
  TestBed.configureTestingModule({
    providers: [
      { provide: BeneficiariesApi, useValue: api },
      { provide: SessionStore, useValue: { status } },
    ],
  });
  return { store: TestBed.inject(BeneficiariesStore), api, status };
}

describe('BeneficiariesStore', () => {
  it('loads the beneficiaries once', async () => {
    const { store, api } = setup();

    await store.load();
    await store.load();

    expect(store.beneficiaries()).toEqual([LUCIA]);
    expect(api.list).toHaveBeenCalledOnce();
  });

  it('adds a beneficiary in name order', async () => {
    const { store } = setup();
    await store.load();

    await store.add({
      name: 'Carlos Pérez',
      identifier: { kind: 'iban', value: 'ES8101821234560201567890' },
    });

    expect(store.beneficiaries().map((item) => item.name)).toEqual([
      'Carlos Pérez',
      'Lucía Martín',
    ]);
  });

  it('removes a beneficiary', async () => {
    const { store, api } = setup();
    await store.load();

    await store.remove('ben_1');

    expect(api.remove).toHaveBeenCalledWith('ben_1');
    expect(store.beneficiaries()).toEqual([]);
  });

  it('forgets everything when the session ends', async () => {
    const { store, status } = setup();
    await store.load();

    status.set('anonymous');
    TestBed.tick();

    expect(store.beneficiaries()).toEqual([]);
    expect(store.status()).toBe('idle');
  });
});
