import type { ApiProblem } from './api-problem.js';

/** An error that carries the normalised problem of a failed HTTP call. Its message is the problem's detail or title. */
export class ProblemError extends Error {
  constructor(
    /** The normalised problem. */
    readonly problem: ApiProblem,
    options?: ErrorOptions,
  ) {
    super(problem.detail ?? problem.title, options);
    this.name = 'ProblemError';
  }
}
