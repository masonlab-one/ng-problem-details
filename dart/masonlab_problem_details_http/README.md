<p align="center"><img src="https://raw.githubusercontent.com/masonlab-one/problem-details/main/assets/logo.png" alt="MasonLab" width="96"></p>

# masonlab_problem_details_http

[![CI](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml)
[![pub package](https://img.shields.io/pub/v/masonlab_problem_details_http.svg)](https://pub.dev/packages/masonlab_problem_details_http)
[![pub points](https://img.shields.io/pub/points/masonlab_problem_details_http)](https://pub.dev/packages/masonlab_problem_details_http/score)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue)](https://github.com/masonlab-one/problem-details#licence)
[![Docs](https://img.shields.io/badge/docs-docs.masonlab.one-2563EB)](https://docs.masonlab.one/packages/problem-details/)

Every failed [package:http](https://pub.dev/packages/http) call becomes a `ProblemException` carrying one typed
[RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem: `status`, a stable `code`, a `title` that is never empty,
field errors and the correlation id. Offline is the `Network` problem, not a `ClientException` with a socket message.

```dart
final client = ProblemClient();

try {
  await client.post(Uri.parse('https://api.example.com/users'), body: jsonEncode(user));
} on ProblemException catch (error) {
  final problem = error.problem; // status, code, title, detail, fieldErrors, correlationId
  emailError = problem.errorsFor('email').firstOrNull;
}
```

## Install

```bash
dart pub add masonlab_problem_details_http
```

It re-exports [`masonlab_problem_details`](https://pub.dev/packages/masonlab_problem_details), so one import gives
you `ApiProblem`, `ProblemOptions` and the rest. Needs Dart 3.8 and http 1.5 or later.

## Use

`ProblemClient` is a package:http `Client`: use it wherever you use one, or wrap the client you already have (a
`RetryClient`, a `cupertino_http` or `cronet_http` client). Closing it closes the wrapped client.

```dart
final client = ProblemClient(
  inner: RetryClient(Client()),
  options: const ProblemOptions(fallbackTitle: 'Something went wrong'),
);
```

| The call                            | What you get                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------------- |
| A response from 200 to 299          | The response, untouched                                                             |
| Any other response                  | `ProblemException` with the problem its body describes                              |
| No response (`ClientException`)     | `ProblemException` with the `Network` problem; the `ClientException` is its `cause` |
| Aborted (`RequestAbortedException`) | Rethrown as it is                                                                   |

Have a `Response` already? `problemFromResponse(response)` reads it; `readStreamedProblem(streamedResponse)` reads a
streamed one.

## The family

| Package                                                                                   | Use it with                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------- |
| [`masonlab_problem_details`](https://pub.dev/packages/masonlab_problem_details)           | Any client: the rules, pure Dart, no dependencies |
| [`masonlab_problem_details_http`](https://pub.dev/packages/masonlab_problem_details_http) | [package:http](https://pub.dev/packages/http)     |
| [`masonlab_problem_details_dio`](https://pub.dev/packages/masonlab_problem_details_dio)   | [Dio](https://pub.dev/packages/dio)               |

The same rules ship for TypeScript as [`@masonlab/problem-details`](https://www.npmjs.com/package/@masonlab/problem-details)
and for Angular as [`@masonlab/ng-problem-details`](https://www.npmjs.com/package/@masonlab/ng-problem-details), so a
Flutter app and a web app read the same API errors the same way. Full docs:
[docs.masonlab.one/packages/problem-details](https://docs.masonlab.one/packages/problem-details/).

## Licence

Licensed under either of [Apache License, Version 2.0](https://github.com/masonlab-one/problem-details/blob/main/LICENSE-APACHE)
or [MIT license](https://github.com/masonlab-one/problem-details/blob/main/LICENSE-MIT) at your option.
The MasonLab name and logo are not covered by these licences; see
[NOTICE](https://github.com/masonlab-one/problem-details/blob/main/NOTICE).
