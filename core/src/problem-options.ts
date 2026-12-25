/** How a response is read into an {@link ApiProblem}. Every member has a default. */
export interface ProblemOptions {
  /**
   * Response headers that may carry the correlation id, tried in order after the body.
   * Default `['X-Correlation-ID', 'X-Request-ID']`.
   */
  readonly correlationIdHeaders?: readonly string[];
  /**
   * Body members that may carry the correlation id, tried in order. Default `['correlationId', 'traceId', 'requestId']`
   * (ASP.NET Core adds `traceId` to every problem it writes).
   */
  readonly correlationIdKeys?: readonly string[];
  /** Body members that may carry the error code, tried in order. Default `['code', 'errorCode']`. */
  readonly codeKeys?: readonly string[];
  /** The code for a problem that arrived without one. Default: see {@link codeForStatus}. */
  readonly codeForStatus?: (status: number) => string;
  /**
   * The title for a problem whose body has none, instead of the status text or the standard reason phrase ("Not
   * Found"). Use it to keep raw HTTP wording off the page or to translate it. A blank value is ignored. To pick text
   * per status or by a locale that changes at run time, check {@link ApiProblem.titleSource} where you show the problem.
   */
  readonly fallbackTitle?: string;
  /** What to show when no response arrived. Override it to translate the text. */
  readonly networkProblem?: { readonly title: string; readonly detail?: string };
}
