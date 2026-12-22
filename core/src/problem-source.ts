import type { HeaderReader } from './header-reader.js';

/** A failed response, as any HTTP client reports it: what {@link problemFrom} reads a problem from. */
export interface ProblemSource {
  /** The HTTP status; 0 when no response arrived. */
  readonly status: number;
  /** The status text, if the client keeps it. HTTP/2 has none; `OK` and `Unknown Error` are never used as a title. */
  readonly statusText?: string | null;
  /** The response headers, for the correlation id. */
  readonly headers?: HeaderReader | null;
  /** The parsed body: an object for JSON, a string for text, or undefined. */
  readonly body?: unknown;
}
