# Use package:http with Dart

_Step 2 of 5 in the [Dart reading order](../README.md#dart-and-flutter)._

`masonlab_problem_details_http` gives you `ProblemClient`, a package:http `Client` that throws a `ProblemException` for
every failed call.

## Flow

```mermaid
sequenceDiagram
    autonumber
    participant UI as Your code
    participant PC as ProblemClient
    participant C as Inner client
    participant API as Server

    UI->>PC: client.post(url, body)
    PC->>C: send(request)
    alt aborted (RequestAbortedException)
        C-->>PC: throws
        PC-->>UI: rethrows it as it is
    else no response (ClientException)
        C-->>PC: throws ClientException
        PC-->>UI: throws ProblemException (status 0, code Network, cause = the ClientException)
    else response
        C->>API: request
        API-->>C: response
        C-->>PC: StreamedResponse
        alt 200 to 299
            PC-->>UI: the response, untouched
        else failure
            PC->>PC: read the body once, as UTF-8
            PC->>PC: problemFrom(status, reason phrase, headers, body)
            PC-->>UI: throws ProblemException(problem)
        end
    end
```

## Wrap the client you have

```dart
final client = ProblemClient(
  inner: RetryClient(Client()), // or a cupertino_http / cronet_http client
  options: const ProblemOptions(fallbackTitle: 'Something went wrong'),
);
```

Put `ProblemClient` outside a `RetryClient`, so retries happen first and only the final failure becomes a problem.
Closing `ProblemClient` closes the client it wraps.

## Read a response yourself

| You have             | Call                                                 |
| -------------------- | ---------------------------------------------------- |
| A `Response`         | `problemFromResponse(response)`                      |
| A `StreamedResponse` | `await readStreamedProblem(response)`                |
| Only the header map  | `headerReaderOf(headers)` for `ProblemSource.header` |

A body that breaks while it is read still gives a problem with the status and the correlation header.

---

Previous: [Getting started](getting-started.md) · Next: [Use Dio with Dart](dio.md)
