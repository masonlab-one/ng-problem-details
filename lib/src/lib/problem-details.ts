/**
 * An RFC 9457 problem details object as it arrives over the wire. Every member is optional: servers leave some out, and
 * any other member is an extension.
 */
export interface ProblemDetails {
  /** A URI reference that identifies the problem type. `about:blank` when absent. */
  readonly type?: string;
  /** A short, human-readable summary of the problem type. */
  readonly title?: string;
  /** The HTTP status code the server generated for this occurrence. */
  readonly status?: number;
  /** A human-readable explanation specific to this occurrence. */
  readonly detail?: string;
  /** A URI reference that identifies this occurrence. */
  readonly instance?: string;
  /** Extension members. */
  readonly [extension: string]: unknown;
}
