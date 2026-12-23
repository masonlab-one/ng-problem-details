<p align="center"><img src="https://raw.githubusercontent.com/masonlab-one/problem-details/main/assets/logo.png" alt="MasonLab" width="96"></p>

# masonlab_problem_details_dio

[![CI](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml)
[![pub package](https://img.shields.io/pub/v/masonlab_problem_details_dio.svg)](https://pub.dev/packages/masonlab_problem_details_dio)
[![pub points](https://img.shields.io/pub/points/masonlab_problem_details_dio)](https://pub.dev/packages/masonlab_problem_details_dio/score)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue)](https://github.com/masonlab-one/problem-details#licence)
[![Docs](https://img.shields.io/badge/docs-docs.masonlab.one-2563EB)](https://docs.masonlab.one/packages/problem-details/)

A [Dio](https://pub.dev/packages/dio) interceptor that puts one typed [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)
problem on every failed call: `status`, a stable `code`, a `title` that is never empty, field errors and the
correlation id. Offline and timeouts are the `Network` problem, not a `DioException` message.

```dart
final dio = Dio()..interceptors.add(ProblemInterceptor());

try {
  await dio.post<void>('https://api.example.com/users', data: user);
} on DioException catch (error) {
  final problem = error.problem; // status, code, title, detail, fieldErrors, correlationId
  emailError = problem.errorsFor('email').firstOrNull;
}
```

## Install

```bash
dart pub add masonlab_problem_details_dio
```

It re-exports [`masonlab_problem_details`](https://pub.dev/packages/masonlab_problem_details), so one import gives
you `ApiProblem`, `ProblemOptions` and the rest. Needs Dart 3.8 and Dio 5.4 or later.

## Use

Add `ProblemInterceptor` **last**, after interceptors that retry or refresh a token, so it sees only the failures they
could not recover from.

| The call                                             | `error.problem`                                               |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| A response Dio rejects (`badResponse`)               | The problem its body describes, JSON, text, bytes or a stream |
| No response (connection error, timeout, certificate) | The `Network` problem; Dio's error is the `cause`             |
| Cancelled (`CancelToken`)                            | Passed on unchanged: `error.error` stays Dio's own            |

The interceptor sets `error.error` to a `ProblemException`, so code that only sees the exception can use
`problemOf(error.error)`. Without the interceptor, `error.problem` still reads the response, with the default options.

```dart
dio.interceptors.add(ProblemInterceptor(options: const ProblemOptions(fallbackTitle: 'Something went wrong')));
```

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
