import type { ProblemTitleSource } from './problem-title-source.js';

/**
 * Every HTTP failure in one normalised shape, so no feature parses an error response itself. A request that never got
 * a response (offline, CORS, a dropped connection) has status 0 and the `Network` code.
 */
export interface ApiProblem {
  /** The HTTP status; 0 when no response arrived. */
  readonly status: number;
  /** The RFC 9457 `type` URI, `about:blank` when the server sent none. */
  readonly type: string;
  /**
   * A short, stable code to branch on: the body's `code` (see {@link ProblemOptions.codeKeys}), or else the code its
   * status implies (`Validation`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `Unexpected`), or `Network`.
   */
  readonly code: string;
  /**
   * The summary to show. Never empty: when the body has no title it is {@link ProblemOptions.fallbackTitle} or the
   * status's reason phrase, and {@link ApiProblem.titleSource} says which.
   */
  readonly title: string;
  /**
   * Where {@link ApiProblem.title} came from. Always set by `problemFrom` and `networkProblem`; a problem built by hand
   * may leave it out. Show `title` only when it is `server` to put the app's own text in place of protocol wording:
   * `problem.detail ?? (problem.titleSource === 'server' ? problem.title : undefined) ?? 'Something went wrong'`.
   */
  readonly titleSource?: ProblemTitleSource;
  /** The occurrence-specific explanation, when the server sent one. */
  readonly detail?: string;
  /** The RFC 9457 `instance`, when the server sent one. */
  readonly instance?: string;
  /**
   * Validation messages by field, as the server names the field. Look a field up with {@link fieldErrorsFor}, which
   * ignores case and JSON path or pointer prefixes.
   */
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  /** The id the server logged this request under: quote it when reporting the failure. */
  readonly correlationId?: string;
  /** Every member of the body that is not one of the RFC 9457 members above. */
  readonly extensions: Readonly<Record<string, unknown>>;
}
