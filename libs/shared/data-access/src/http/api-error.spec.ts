import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { ApiError, toApiError } from './api-error';

function problem(status: number, body: unknown): HttpErrorResponse {
  return new HttpErrorResponse({
    status,
    error: body,
    headers: new HttpHeaders({ 'Content-Type': 'application/problem+json' }),
    url: '/api/v1/payments',
  });
}

describe('toApiError', () => {
  it('reads RFC 9457 problem details with field errors', () => {
    const error = toApiError(
      problem(422, {
        type: 'https://alinedbank.example/problems/validation',
        title: 'Check the highlighted fields.',
        status: 422,
        detail: 'The transfer could not be created.',
        code: 'validation_failed',
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        errors: [{ field: 'creditor.iban', code: 'invalid_iban', message: 'Enter a valid IBAN.' }],
      }),
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error.kind).toBe('problem');
    expect(error.status).toBe(422);
    expect(error.code).toBe('validation_failed');
    expect(error.title).toBe('Check the highlighted fields.');
    expect(error.detail).toBe('The transfer could not be created.');
    expect(error.traceId).toBe('4bf92f3577b34da6a3ce929d0e0e4736');
    expect(error.fieldError('creditor.iban')?.message).toBe('Enter a valid IBAN.');
    expect(error.fieldError('amount')).toBeUndefined();
    expect(error.message).toBe('The transfer could not be created.');
  });

  it('treats a status 0 as a network failure', () => {
    const error = toApiError(new HttpErrorResponse({ status: 0, url: '/api/v1/accounts' }));

    expect(error.kind).toBe('network');
    expect(error.status).toBe(0);
    expect(error.fieldErrors).toEqual([]);
  });

  it('falls back to an unknown error when the body is not problem details', () => {
    const error = toApiError(
      new HttpErrorResponse({ status: 502, error: '<html>Bad gateway</html>', url: '/api/v1/x' }),
    );

    expect(error.kind).toBe('unknown');
    expect(error.status).toBe(502);
    expect(error.code).toBeUndefined();
  });

  it('ignores malformed field errors instead of failing', () => {
    const error = toApiError(
      problem(400, { title: 'Bad request', status: 400, errors: [{ x: 1 }] }),
    );

    expect(error.kind).toBe('problem');
    expect(error.fieldErrors).toEqual([]);
  });

  it('flags errors that require signing in again', () => {
    expect(toApiError(problem(401, { title: 'Signed out', status: 401 })).isUnauthorized).toBe(
      true,
    );
    expect(toApiError(problem(403, { title: 'Forbidden', status: 403 })).isUnauthorized).toBe(
      false,
    );
  });
});
