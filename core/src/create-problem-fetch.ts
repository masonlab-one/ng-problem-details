import { networkProblem } from './network-problem.js';
import { ProblemError } from './problem-error.js';
import type { ProblemFetchOptions } from './problem-fetch-options.js';
import { readProblem } from './read-problem.js';

/**
 * A `fetch` that throws a {@link ProblemError} for every failed call: a response that is not OK carries the problem its
 * body describes, and a request that got no response carries the `Network` problem. A cancelled request (an
 * `AbortError`) is rethrown as it is. Successful responses are returned untouched.
 *
 * @example
 * ```ts
 * const api = createProblemFetch({ fallbackTitle: 'Something went wrong' });
 * try {
 *   await api('/api/users', { method: 'POST', body });
 * } catch (error) {
 *   const problem = problemOf(error); // status, code, title, detail, fieldErrors
 * }
 * ```
 */
export function createProblemFetch(options: ProblemFetchOptions = {}): typeof fetch {
  const { fetch: inner, ...problemOptions } = options;
  return async (input, init) => {
    let response: Response;
    try {
      response = await (inner ?? globalThis.fetch)(input, init);
    } catch (error) {
      if (isAbort(error)) {
        throw error;
      }
      throw new ProblemError(networkProblem(problemOptions), { cause: error });
    }
    if (!response.ok) {
      throw new ProblemError(await readProblem(response, problemOptions));
    }
    return response;
  };
}

function isAbort(error: unknown): boolean {
  return error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
