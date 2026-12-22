/**
 * Reads one response header by name, in any case: the `Headers` of `fetch`, Angular's `HttpHeaders` and most HTTP
 * clients' header objects already fit.
 */
export interface HeaderReader {
  /** The header's value; null or undefined when the response has no such header. */
  get(name: string): string | null | undefined;
}
