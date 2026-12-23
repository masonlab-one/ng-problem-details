<p align="center"><img src="https://raw.githubusercontent.com/masonlab-one/problem-details/main/assets/logo.png" alt="MasonLab" width="96"></p>

# masonlab_problem_details

[![CI](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml)
[![pub package](https://img.shields.io/pub/v/masonlab_problem_details.svg)](https://pub.dev/packages/masonlab_problem_details)
[![pub points](https://img.shields.io/pub/points/masonlab_problem_details)](https://pub.dev/packages/masonlab_problem_details/score)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue)](https://github.com/masonlab-one/problem-details#licence)
[![Docs](https://img.shields.io/badge/docs-docs.masonlab.one-2563EB)](https://docs.masonlab.one/packages/problem-details/)

One typed problem for every failed HTTP call in a Dart or Flutter app, read from
[RFC 9457 problem details](https://www.rfc-editor.org/rfc/rfc9457) (and RFC 7807 before it). Pure Dart, no
dependencies: this package holds the rules; use it through
[`masonlab_problem_details_http`](https://pub.dev/packages/masonlab_problem_details_http) or
[`masonlab_problem_details_dio`](https://pub.dev/packages/masonlab_problem_details_dio), or directly with any client.

Without it, every screen parses error bodies itself: one reads `body['title']`, another `body['message']`, a third
shows "Connection refused" to an offline user, and validation messages never reach the form fields.

```dart
final problem = problemFrom(ProblemSource(status: 400, body: jsonDecode(responseText)));
// ApiProblem(status: 400, code: 'Validation', title, detail, fieldErrors, correlationId, extensions)
emailError = problem.errorsFor('email').firstOrNull;
```

- **One shape for every failure:** `status`, a stable `code` to branch on, a `title` that is never empty,
  `detail`, `fieldErrors`, the `correlationId` to quote to support, and every extension member.
- **Reads the shapes servers really send:** ASP.NET Core's `errors` dictionary and `traceId`, RFC 9457's `errors`
  array with JSON pointers, RFC 7807's `invalid-params`.
- **Field errors for forms:** `problem.errorsFor('lines[0].quantity')` finds `Lines[0].Quantity`,
  `#/lines/0/quantity` and `lines.0.quantity` alike.
- **Offline is a problem, not a crash:** no response is the `Network` problem, with text you can translate.
- Works everywhere Dart runs: Flutter, the VM, the web (JavaScript and WebAssembly).

## Install

```bash
dart pub add masonlab_problem_details
```

Needs Dart 3.8 or later (Flutter 3.32 or later).

## Use

```dart
import 'package:masonlab_problem_details/masonlab_problem_details.dart';

ApiProblem readFailure(int status, String? reasonPhrase, Map<String, String> headers, String body) => problemFrom(
  ProblemSource(
    status: status,
    reasonPhrase: reasonPhrase,
    header: (name) => headers[name.toLowerCase()],
    body: parseProblemBody(body),
  ),
);
```

Then branch on `problem.code` (`Validation`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`,
`TooManyRequests`, `Unexpected`, `Network`, or your server's own such as `Email.Taken`), show `problem.title`,
and put `problem.errorsFor(field)` under each form field. Throw it as a `ProblemException` and read it back with
`problemOf(error)`.

## Options

| Option                 | Default                                     | What it does                                              |
| ---------------------- | ------------------------------------------- | --------------------------------------------------------- |
| `codeKeys`             | `['code', 'errorCode']`                     | Body members that carry the code.                         |
| `codeForStatus`        | `codeForStatus`                             | The code for a problem without one.                       |
| `correlationIdKeys`    | `['correlationId', 'traceId', 'requestId']` | Body members that carry the correlation id.               |
| `correlationIdHeaders` | `['X-Correlation-ID', 'X-Request-ID']`      | Headers tried after the body.                             |
| `fallbackTitle`        | none                                        | The title when the body has none, instead of "Not Found". |
| `networkProblem`       | English text                                | The title and detail when no response arrived.            |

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
