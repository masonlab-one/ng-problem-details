# Intercept a failed request

_Step 2 of 7 in the [reading order](../README.md#reading-order)._

`problemDetailsInterceptor(options)` returns a functional `HttpInterceptorFn`. For the requests it handles, every
`HttpErrorResponse` becomes an `ApiError` whose `problem` is the normalised `ApiProblem`.

## Example

`app.config.ts` for a standalone Angular app: only calls to your own API are handled, and the interceptor runs first so
it sees each failure after the others had their chance.

```ts
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { HttpInterceptorFn, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { problemDetailsInterceptor } from '@masonlab/ng-problem-details';

// Your own interceptors, shown so the order is clear.
const authInterceptor: HttpInterceptorFn = (request, next) =>
  next(request.clone({ setHeaders: { Authorization: 'Bearer <token>' } }));
const retryInterceptor: HttpInterceptorFn = (request, next) => next(request);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(
      withFetch(),
      withInterceptors([
        problemDetailsInterceptor({
          handles: (request) => request.url.startsWith('/api/'), // third-party calls keep their HttpErrorResponse
          correlationIdHeaders: ['x-correlation-id', 'traceparent'],
          networkProblem: { title: 'You appear to be offline', detail: 'Check your connection and try again.' },
          fallbackTitle: 'Something went wrong', // instead of "Not Found" when the body has no title
        }),
        authInterceptor,
        retryInterceptor,
      ]),
    ),
  ],
};
```

Every failed `/api/` call now errors with an `ApiError`:

```ts
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, EMPTY, Observable } from 'rxjs';
import { ApiError } from '@masonlab/ng-problem-details';

export interface Customer {
  readonly id: string;
  readonly name: string;
}

@Injectable({ providedIn: 'root' })
export class CustomersApi {
  private readonly http = inject(HttpClient);

  load(id: string): Observable<Customer> {
    return this.http.get<Customer>(`/api/customers/${id}`).pipe(
      catchError((error: unknown) => {
        if (error instanceof ApiError && error.problem.code === 'NotFound') {
          return EMPTY; // treat a missing customer as "nothing to show"
        }
        throw error;
      }),
    );
  }
}
```

## Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Component or service
    participant I as problemDetailsInterceptor
    participant N as next interceptors / backend
    participant T as toApiProblem

    C->>I: request
    alt handles(request) is false
        I->>N: pass through untouched
    else handled
        I->>N: next(request)
        N-->>I: error
        alt not an HttpErrorResponse
            I-->>C: rethrow as is
        else body is a Blob or ArrayBuffer
            I->>I: read it as text (Blob.text, FileReader fallback, TextDecoder)
            I->>I: parse as JSON, else keep the text
            I->>T: response with the parsed body
            T-->>I: ApiProblem
            I-->>C: throw ApiError(problem, response)
        else body is a string
            I->>I: parse as JSON, else keep the text
            I->>T: response with the parsed body
            I-->>C: throw ApiError
        else body is an object or null
            I->>T: response as is
            I-->>C: throw ApiError
        end
    end
```

## Where to put it

```ts
provideHttpClient(
  withInterceptors([
    problemDetailsInterceptor({ handles: (request) => request.url.startsWith('/api/') }),
    authInterceptor,
    retryInterceptor,
  ]),
);
```

Interceptors run in order on the way out and in reverse order on the way back. Put this one **first**, so it sees each
failure **last**, after a retry or a token refresh has had its chance. An error that a later interceptor recovers from
never reaches it.

## Why blobs and text

A request made with `responseType: 'blob'` (file downloads) or `'arraybuffer'` receives its error body in that type
too, and `'text'` requests receive a string. Without reading it, the server's problem would be lost. Reading never
throws: an unreadable body becomes an empty string, and then a problem built from the status alone.

## What the error carries

| Member           | Value                                                                               |
| ---------------- | ----------------------------------------------------------------------------------- |
| `error.problem`  | The [normalised problem](normalise-problem.md).                                     |
| `error.response` | The `HttpErrorResponse`, with the body parsed when it was a blob, buffer or string. |
| `error.message`  | The problem's `detail`, else its `title`.                                           |
| `error.name`     | `ApiError`.                                                                         |

---

<!-- nav -->

- Previous: [Getting started](../getting-started.md)
- [Documentation home](../README.md)
- Next: [Normalise a problem](normalise-problem.md)
