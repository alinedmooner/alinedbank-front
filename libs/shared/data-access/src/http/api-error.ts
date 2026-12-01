import type { HttpErrorResponse } from '@angular/common/http';
import type { components } from '../generated/api';

/** A validation failure on one request field, as sent by the API. */
export type FieldError = components['schemas']['FieldError'];

/** RFC 9457 problem details with the AlinedBank extensions. */
export type ProblemDetails = components['schemas']['ProblemDetails'];

/** Where an error came from: the API's problem details, the network, or anything else. */
export type ApiErrorKind = 'problem' | 'network' | 'unknown';

/**
 * Error raised for every failed API call, so features handle one shape whatever went wrong.
 *
 * Messages (`title`, `detail`, field messages) are written by the API for end users in the
 * request's language; `code` is stable and meant for branching.
 */
export class ApiError extends Error {
  /** Where the error came from. */
  readonly kind: ApiErrorKind;

  /** HTTP status; 0 for network failures. */
  readonly status: number;

  /** Stable machine-readable code, when the API sent one. */
  readonly code: string | undefined;

  /** Short summary of the problem type. */
  readonly title: string | undefined;

  /** Explanation of this occurrence. */
  readonly detail: string | undefined;

  /** Trace id of the failed request, for support. */
  readonly traceId: string | undefined;

  /** Field validation failures. */
  readonly fieldErrors: readonly FieldError[];

  /**
   * Creates an API error.
   *
   * @param kind - Origin of the error.
   * @param status - HTTP status, 0 for network failures.
   * @param problem - Problem details sent by the API, if any.
   */
  constructor(kind: ApiErrorKind, status: number, problem?: Partial<ProblemDetails>) {
    super(problem?.detail ?? problem?.title ?? `API request failed with status ${status}`);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = problem?.code;
    this.title = problem?.title;
    this.detail = problem?.detail;
    this.traceId = problem?.traceId;
    this.fieldErrors = problem?.errors ?? [];
  }

  /**
   * Whether the session is missing or expired and the user must sign in again.
   *
   * @returns `true` for status 401.
   */
  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  /**
   * Finds the error reported for a request field.
   *
   * @param field - Dotted path of the field, e.g. `creditor.iban`.
   * @returns The field error, if the API reported one.
   */
  fieldError(field: string): FieldError | undefined {
    return this.fieldErrors.find((error) => error.field === field);
  }
}

/**
 * Whether a value looks like a field error.
 *
 * @param value - Item of the problem's `errors` array.
 * @returns `true` when it has string `field`, `code` and `message`.
 */
function isFieldError(value: unknown): value is FieldError {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['field'] === 'string' &&
    typeof candidate['code'] === 'string' &&
    typeof candidate['message'] === 'string'
  );
}

/**
 * Converts an Angular HTTP error into an {@link ApiError}.
 *
 * Problem details are read defensively: unexpected shapes degrade to an `unknown` error, and
 * malformed field errors are dropped, so error handling never throws.
 *
 * @param response - Error response from `HttpClient`.
 * @returns The normalized error.
 * @pattern Adapter from the transport error to the domain error.
 */
export function toApiError(response: HttpErrorResponse): ApiError {
  if (response.status === 0) {
    return new ApiError('network', 0);
  }
  const body: unknown = response.error;
  if (
    typeof body !== 'object' ||
    body === null ||
    typeof (body as ProblemDetails).title !== 'string'
  ) {
    return new ApiError('unknown', response.status);
  }
  const problem = body as ProblemDetails;
  return new ApiError('problem', response.status, {
    ...problem,
    errors: Array.isArray(problem.errors) ? problem.errors.filter(isFieldError) : [],
  });
}
