import { toSession } from './session';

describe('toSession', () => {
  it('maps the API session to the front-end model', () => {
    expect(
      toSession({
        customer: {
          id: 'cus_1',
          displayName: 'Ana',
          market: 'MX',
          status: 'UNDER_REVIEW',
          locale: 'es-MX',
        },
        idleTimeoutSeconds: 300,
      }),
    ).toEqual({
      customerId: 'cus_1',
      displayName: 'Ana',
      market: 'MX',
      status: 'under-review',
      locale: 'es-MX',
      idleTimeoutMs: 300_000,
    });
  });
});
