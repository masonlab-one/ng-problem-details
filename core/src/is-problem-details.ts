import type { ProblemDetails } from './problem-details.js';

/** Whether a value looks like a problem details body: an object with at least one RFC 9457 member or a code. */
export function isProblemDetails(value: unknown): value is ProblemDetails {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    ('title' in value || 'type' in value || 'detail' in value || 'code' in value)
  );
}
