import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblem, ProblemError, ProblemOptions } from '@masonlab/problem-details';
import { toApiProblem } from './to-api-problem';

/**
 * The problem behind an error (an {@link ApiError} or any other `ProblemError`, or a raw `HttpErrorResponse` when the
 * interceptor is not in use), or undefined when it is not an HTTP failure. Handy for a resource's `error()` or a
 * `catchError`.
 */
export function problemOf(error: unknown, options?: ProblemOptions): ApiProblem | undefined {
  if (error instanceof ProblemError) {
    return error.problem;
  }
  return error instanceof HttpErrorResponse ? toApiProblem(error, options) : undefined;
}
