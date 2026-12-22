import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblem, ProblemError } from '@masonlab/problem-details';

/**
 * What a failed call errors with once the interceptor ran: the normalised problem, and the raw response. A
 * `ProblemError`, so code shared with non-Angular clients can catch both the same way.
 */
export class ApiError extends ProblemError {
  constructor(
    problem: ApiProblem,
    /** The raw response, for anything unusual. */
    readonly response?: HttpErrorResponse,
  ) {
    super(problem);
    this.name = 'ApiError';
  }
}
