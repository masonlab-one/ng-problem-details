import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { ApiError, ProblemOptions, toApiProblem } from './problem';

/** Options for {@link problemDetailsInterceptor}. */
export interface ProblemDetailsInterceptorOptions extends ProblemOptions {
  /**
   * Which requests to handle. Default: every request. Narrow it to your own API (for example
   * `request => request.url.startsWith('/api/')`) so third-party calls keep their raw `HttpErrorResponse`.
   */
  readonly handles?: (request: HttpRequest<unknown>) => boolean;
}

/**
 * An interceptor that turns every failed call it handles into an {@link ApiError}, so a feature reads `error.problem`
 * and never parses a response itself. It reads the problem from JSON, text, `Blob` and `ArrayBuffer` responses, so a
 * failed file download reports its title and detail too.
 *
 * Put it first in `withInterceptors([...])`: it then sees each failure last, after any retry or token refresh.
 */
export function problemDetailsInterceptor(options: ProblemDetailsInterceptorOptions = {}): HttpInterceptorFn {
  const { handles = () => true, ...problemOptions } = options;
  return (request, next) => {
    if (!handles(request)) {
      return next(request);
    }
    return next(request).pipe(
      catchError((error: unknown) => {
        if (!(error instanceof HttpErrorResponse)) {
          return throwError(() => error);
        }
        const body: unknown = error.error;
        if (body instanceof Blob || body instanceof ArrayBuffer) {
          return from(readText(body)).pipe(
            switchMap((text) => throwError(() => toApiError(withBody(error, parseJson(text)), problemOptions))),
          );
        }
        if (typeof body === 'string') {
          return throwError(() => toApiError(withBody(error, parseJson(body)), problemOptions));
        }
        return throwError(() => toApiError(error, problemOptions));
      }),
    );
  };
}

function toApiError(response: HttpErrorResponse, options: ProblemOptions): ApiError {
  return new ApiError(toApiProblem(response, options), response);
}

function withBody(error: HttpErrorResponse, body: unknown): HttpErrorResponse {
  return new HttpErrorResponse({
    error: body,
    headers: error.headers,
    status: error.status,
    // Carried over as is; the problem never uses it as a title when it is HTTP/2's stand-in 'OK'.
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    statusText: error.statusText,
    url: error.url ?? undefined,
  });
}

/** The text of a binary body, or an empty string when it cannot be read. */
async function readText(body: Blob | ArrayBuffer): Promise<string> {
  try {
    if (body instanceof ArrayBuffer) {
      return new TextDecoder().decode(body);
    }
    if (typeof body.text === 'function') {
      return await body.text();
    }
    // Older runtimes and some test DOMs have no Blob.text().
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.onerror = () => {
        reject(reader.error ?? new Error('Could not read the error body.'));
      };
      reader.readAsText(body);
    });
  } catch {
    return '';
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
