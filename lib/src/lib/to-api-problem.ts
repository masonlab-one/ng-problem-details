import { HttpErrorResponse } from '@angular/common/http';
import { ApiProblem, problemFrom, ProblemOptions } from '@masonlab/problem-details';

/** Normalises any `HttpErrorResponse` into an `ApiProblem`, with the rules of `problemFrom`. */
export function toApiProblem(response: HttpErrorResponse, options: ProblemOptions = {}): ApiProblem {
  return problemFrom(
    {
      status: response.status,
      // HTTP/2 has no status text: Angular fills in 'OK' or 'Unknown Error', which problemFrom never uses as a title.
      // eslint-disable-next-line @typescript-eslint/no-deprecated
      statusText: response.statusText,
      headers: response.headers,
      body: response.error,
    },
    options,
  );
}
