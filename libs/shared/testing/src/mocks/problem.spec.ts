import { problemResponse } from './problem';

describe('problemResponse', () => {
  it('builds an RFC 9457 response with the AlinedBank extensions', async () => {
    const response = problemResponse({
      status: 422,
      code: 'validation_failed',
      title: 'Check the highlighted fields.',
      errors: [{ field: 'creditor.iban', code: 'invalid_iban', message: 'Enter a valid IBAN.' }],
    });
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(422);
    expect(response.headers.get('Content-Type')).toBe('application/problem+json');
    expect(body).toMatchObject({
      type: 'about:blank',
      title: 'Check the highlighted fields.',
      status: 422,
      code: 'validation_failed',
      errors: [{ field: 'creditor.iban', code: 'invalid_iban', message: 'Enter a valid IBAN.' }],
    });
    expect(body['traceId']).toMatch(/^[0-9a-f]{32}$/);
  });

  it('includes a detail when given', async () => {
    const body = (await problemResponse({
      status: 404,
      code: 'account_not_found',
      title: 'Account not found.',
      detail: 'It may have been closed.',
    }).json()) as Record<string, unknown>;

    expect(body['detail']).toBe('It may have been closed.');
    expect(body).not.toHaveProperty('errors');
  });
});
