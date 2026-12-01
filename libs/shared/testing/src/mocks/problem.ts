import { HttpResponse } from 'msw';
import type { FieldError } from '@ab/shared/data-access';

/** What a mocked failure returns. */
export interface MockProblem {
  /** HTTP status, 400 to 599. */
  readonly status: number;
  /** Stable machine-readable code the front-end branches on. */
  readonly code: string;
  /** End-user readable summary. */
  readonly title: string;
  /** End-user readable explanation of this occurrence. */
  readonly detail?: string;
  /** Field validation failures. */
  readonly errors?: readonly FieldError[];
}

/**
 * Random 32-character hexadecimal trace id, like the back-end's OpenTelemetry trace ids.
 *
 * @returns A new trace id.
 */
function traceId(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}

/**
 * Builds the RFC 9457 problem details response the real API returns on failure, so mocked
 * errors exercise the same code paths as real ones.
 *
 * @param problem - Status, code, messages and field errors.
 * @returns An `application/problem+json` response.
 */
export function problemResponse(problem: MockProblem): HttpResponse<Record<string, unknown>> {
  return HttpResponse.json(
    {
      type: 'about:blank',
      title: problem.title,
      status: problem.status,
      code: problem.code,
      traceId: traceId(),
      ...(problem.detail === undefined ? {} : { detail: problem.detail }),
      ...(problem.errors === undefined ? {} : { errors: problem.errors }),
    },
    { status: problem.status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}
