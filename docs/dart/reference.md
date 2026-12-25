# Dart: API reference

_Step 4 of 5 in the [Dart reading order](../README.md#dart-and-flutter)._

Every export of the three packages. The client packages re-export the core.

## `masonlab_problem_details`

| Export                                 | What it is                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ApiProblem`                           | The normalised failure: `status`, `type`, `code`, `title`, `detail`, `instance`, `fieldErrors`, `correlationId`, `extensions`, `titleSource`, `serverTitle`, `isNetwork`, `errorsFor(field)`. |
| `problemFrom(source, [options])`       | Reads a `ProblemSource` (status, reason phrase, header reader, decoded body).                                                                                                                 |
| `ProblemSource`, `HeaderReader`        | What `problemFrom` reads.                                                                                                                                                                     |
| `ProblemOptions`, `NetworkProblemText` | Code keys, correlation id keys and headers, `codeForStatus`, `fallbackTitle`, network text.                                                                                                   |
| `ProblemTitleSource`                   | Where `ApiProblem.title` came from: `server`, `fallback`, `status` or `network`.                                                                                                              |
| `ProblemException`                     | The exception to throw: `problem` and the client's `cause`.                                                                                                                                   |
| `problemOf(error)`                     | The problem a caught error carries, or null.                                                                                                                                                  |
| `networkProblem([options, id])`        | The problem for no response.                                                                                                                                                                  |
| `parseProblemBody(text)`               | JSON when it is JSON, the text otherwise, null when blank.                                                                                                                                    |
| `isProblemDetails(body)`               | Whether a decoded body is a problem details object.                                                                                                                                           |
| `codeForStatus(status)`                | `Validation`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `TooManyRequests` or `Unexpected`.                                                                                         |
| `normaliseFieldPath(field)`            | `Lines[0].Quantity`, `#/lines/0/quantity` and `$.lines[0].quantity` all become `lines.0.quantity`.                                                                                            |

## `masonlab_problem_details_http`

| Export                                     | What it is                                                  |
| ------------------------------------------ | ----------------------------------------------------------- |
| `ProblemClient({inner, options})`          | A `Client` that throws `ProblemException` for failed calls. |
| `problemFromResponse(response, [options])` | The problem a `Response` describes.                         |
| `readStreamedProblem(response, [options])` | Reads a `StreamedResponse`'s body and returns its problem.  |
| `headerReaderOf(headers)`                  | A case-insensitive `HeaderReader` over a header map.        |

## `masonlab_problem_details_dio`

| Export                             | What it is                                                |
| ---------------------------------- | --------------------------------------------------------- |
| `ProblemInterceptor({options})`    | Puts a `ProblemException` on every failed call's `error`. |
| `DioException.problem`             | The problem of a failed call; never null.                 |
| `problemFromDio(error, [options])` | Reads a `DioException` yourself.                          |

## Behaviour you can rely on

- `title` is never empty; `titleSource` says where it came from, and `serverTitle` is the title only when the body had
  one. `code` is never the `type` URI.
- No response is status 0 and code `Network`, with the client's error as the `cause`.
- An aborted package:http request and a cancelled Dio call are passed on unchanged.
- Bodies are read as UTF-8, whatever the content type says.

---

Previous: [Use Dio with Dart](dio.md) · Next: [Troubleshooting and FAQ](troubleshooting.md)
