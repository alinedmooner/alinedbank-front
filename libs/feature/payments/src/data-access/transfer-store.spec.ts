import { TestBed } from '@angular/core/testing';
import { ApiError } from '@ab/shared/data-access';
import type { MarketStrategy } from '@ab/shared/market';
import { MARKET, MEXICO, SPAIN } from '@ab/shared/market';
import { DRAFT, payment } from '../testing/fixtures';
import type {
  AuthorisationInput,
  BeneficiaryDraft,
  Payment,
  PaymentDraft,
  PayeeVerification,
} from './payment';
import { BeneficiariesStore } from './beneficiaries-store';
import { PaymentsApi } from './payments-api';
import { TransferStore } from './transfer-store';

function setup(market: MarketStrategy = SPAIN) {
  const api = {
    verifyPayee: vi.fn<(identifier: unknown, name: string) => Promise<PayeeVerification>>(() =>
      Promise.resolve({ result: 'close-match', matchedName: 'Lucía Martín Ruiz' }),
    ),
    create: vi.fn<(draft: PaymentDraft, key: string) => Promise<Payment>>(() =>
      Promise.resolve(payment()),
    ),
    authorise: vi.fn<(id: string, input: AuthorisationInput, key: string) => Promise<Payment>>(() =>
      Promise.resolve(payment({ status: 'submitted', authorisation: null })),
    ),
  };
  const beneficiaries = {
    add: vi.fn<(draft: BeneficiaryDraft) => Promise<unknown>>(() => Promise.resolve(null)),
  };
  TestBed.configureTestingModule({
    providers: [
      TransferStore,
      { provide: PaymentsApi, useValue: api },
      { provide: BeneficiariesStore, useValue: beneficiaries },
      { provide: MARKET, useValue: market },
    ],
  });
  return { store: TestBed.inject(TransferStore), api, beneficiaries };
}

describe('TransferStore', () => {
  it('verifies the payee before the review in markets with verification of payee', async () => {
    const { store, api } = setup();

    await store.review(DRAFT, false);

    expect(api.verifyPayee).toHaveBeenCalledWith(DRAFT.creditorIdentifier, 'Lucía Martín');
    expect(store.step()).toBe('review');
    expect(store.verification()).toEqual({
      result: 'close-match',
      matchedName: 'Lucía Martín Ruiz',
    });
  });

  it('skips verification of payee where the market has none', async () => {
    const { store, api } = setup(MEXICO);

    await store.review(DRAFT, false);

    expect(api.verifyPayee).not.toHaveBeenCalled();
    expect(store.verification()).toBeNull();
  });

  it('can adopt the name the payee bank returned', async () => {
    const { store } = setup();
    await store.review(DRAFT, false);

    store.useMatchedName();

    expect(store.draft()?.creditorName).toBe('Lucía Martín Ruiz');
    expect(store.verification()?.result).toBe('match');
  });

  it('creates the payment with one key per intent, reused when retrying', async () => {
    const { store, api } = setup();
    await store.review(DRAFT, false);
    api.create.mockRejectedValueOnce(new ApiError('network', 0));

    await store.confirm();
    expect(store.error()?.kind).toBe('network');
    await store.confirm();

    const [first, second] = api.create.mock.calls;
    expect(first?.[1]).toBe(second?.[1]);
    expect(second?.[0].payeeVerification).toBe('close-match');
    expect(store.step()).toBe('authorise');
  });

  it('uses a new key after the customer edits the transfer', async () => {
    const { store, api } = setup();
    await store.review(DRAFT, false);
    await store.confirm();
    const firstKey = api.create.mock.calls[0]?.[1];

    store.edit();
    await store.review({ ...DRAFT, remittance: 'Cena y cine' }, false);
    await store.confirm();

    expect(api.create.mock.calls[1]?.[1]).not.toBe(firstKey);
  });

  it('authorises, then saves the payee when asked', async () => {
    const { store, api, beneficiaries } = setup();
    await store.review({ ...DRAFT, beneficiaryId: null }, true);
    await store.confirm();

    const done = await store.authorise({ method: 'otp', otp: '123456' });

    expect(api.authorise).toHaveBeenCalledWith(
      'pay_1',
      { method: 'otp', otp: '123456' },
      expect.any(String),
    );
    expect(done).toBe(true);
    expect(store.payment()?.status).toBe('submitted');
    expect(beneficiaries.add).toHaveBeenCalledWith({
      name: 'Lucía Martín',
      identifier: DRAFT.creditorIdentifier,
    });
  });

  it('keeps the challenge and the error after a wrong code', async () => {
    const { store, api } = setup();
    await store.review(DRAFT, false);
    await store.confirm();
    api.authorise.mockRejectedValueOnce(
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

    const done = await store.authorise({ method: 'otp', otp: '000000' });

    expect(done).toBe(false);
    expect(store.step()).toBe('authorise');
    expect(store.error()?.fieldError('otp')?.message).toBe(
      'That code is not right. 2 attempts left.',
    );
  });
});
