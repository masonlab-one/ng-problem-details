# Use Dio with Dart

_Step 3 of 5 in the [Dart reading order](../README.md#dart-and-flutter)._

`masonlab_problem_details_dio` gives you `ProblemInterceptor`, which puts a `ProblemException` on every failed call's
`DioException.error`, and `error.problem` to read it.

## Flow

```mermaid
sequenceDiagram
    autonumber
    participant UI as Your code
    participant D as Dio
    participant I as Other interceptors (retry, token refresh)
    participant PI as ProblemInterceptor
    participant API as Server

    UI->>D: dio.post('/users', data: user)
    D->>API: request
    API-->>D: 422 problem+json (or no response)
    D->>I: onError
    I-->>PI: the failure they could not recover from
    alt cancelled
        PI-->>UI: DioException unchanged
    else response
        PI->>PI: read the body (map, text, bytes or stream)
        PI->>PI: problemFrom(status, reason phrase, headers, body)
        PI-->>UI: DioException with error = ProblemException(problem)
    else no response (connection, timeout, certificate)
        PI-->>UI: DioException with error = ProblemException(Network problem, cause = Dio's error)
    end
    UI->>UI: error.problem
```

## Where to add it

Last. Dio runs error interceptors in the order they were added, so interceptors added before it (retry, token refresh)
get the chance to recover first.

```dart
dio.interceptors
  ..add(RetryInterceptor(dio: dio))
  ..add(ProblemInterceptor());
```

## Reading the problem

- `error.problem` (an extension on `DioException`): the interceptor's problem, or else one read from the response with
  the default options. It is never null.
- `problemOf(error.error)`: for code that only has the inner error.
- `problemFromDio(error, options)`: reads a `DioException` yourself, with your options. A streamed body is not read
  here; the interceptor reads it.

## What counts as no response

Connection errors, the three timeouts, a refused certificate and any other failure without a response all become the
`Network` problem, so the screen shows one offline message. Dio's own error stays available as the problem
exception's `cause`.

---

Previous: [Use package:http with Dart](http.md) · Next: [Reference](reference.md)
