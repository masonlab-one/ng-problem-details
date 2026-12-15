import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblem } from './api-problem';

/** What a failed call errors with once the interceptor ran: the normalised problem, and the raw response. */
export class ApiError extends Error {
  constructor(
    /** The normalised problem. */
    readonly problem: ApiProblem,
    /** The raw response, for anything unusual. */
    readonly response?: HttpErrorResponse,
  ) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
  }
}
