import type { ApiProblem } from './api-problem.js';
import { ProblemError } from './problem-error.js';

/** The problem behind an error thrown by {@link createProblemFetch} (any {@link ProblemError}), or undefined. */
export function problemOf(error: unknown): ApiProblem | undefined {
  return error instanceof ProblemError ? error.problem : undefined;
}
