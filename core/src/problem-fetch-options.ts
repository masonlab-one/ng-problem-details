import type { ProblemOptions } from './problem-options.js';

/** Options for {@link createProblemFetch}. */
export interface ProblemFetchOptions extends ProblemOptions {
  /** The `fetch` to wrap. Default: the global `fetch`. */
  readonly fetch?: typeof fetch;
}
