import { HttpRequest } from '@angular/common/http';
import type { ProblemOptions } from '@masonlab/problem-details';

/** Options for {@link problemDetailsInterceptor}. */
export interface ProblemDetailsInterceptorOptions extends ProblemOptions {
  /**
   * Which requests to handle. Default: every request. Narrow it to your own API (for example
   * `request => request.url.startsWith('/api/')`) so third-party calls keep their raw `HttpErrorResponse`.
   */
  readonly handles?: (request: HttpRequest<unknown>) => boolean;
}
