/**
 * Public API of `@ab/shared/data-access`: HTTP configuration, interceptors, the API error type
 * and the types generated from the OpenAPI contract.
 */
export type { components as ApiComponents, paths as ApiPaths } from './generated/api';
export * from './http/api-config';
export * from './http/api-error';
export * from './http/idempotency-key-interceptor';
export * from './http/problem-details-interceptor';
export * from './http/provide-api';
export * from './http/traceparent-interceptor';
