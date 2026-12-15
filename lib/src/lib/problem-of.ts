import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblem } from './api-problem';
import { ApiError } from './api-error';
import { ProblemOptions } from './problem-options';
import { toApiProblem } from './to-api-problem';

/**
 * The problem behind an error (an {@link ApiError}, or a raw `HttpErrorResponse` when the interceptor is not in use),
 * or undefined when it is not an HTTP failure. Handy for a resource's `error()` or a `catchError`.
 */
export function problemOf(error: unknown, options?: ProblemOptions): ApiProblem | undefined {
  if (error instanceof ApiError) {
    return error.problem;
  }
  return error instanceof HttpErrorResponse ? toApiProblem(error, options) : undefined;
}
