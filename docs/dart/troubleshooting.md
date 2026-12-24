# Troubleshooting and FAQ

_Step 5 of 5 in the [Dart reading order](../README.md#dart-and-flutter)._

Answers to the problems people hit first with the Dart and Flutter packages. Each links to the page with the full
detail.

## `problemOf(error)` returns null

The error is not a `ProblemException`: a bug in your own code, or a failure that did not pass through `ProblemClient`
or `ProblemInterceptor`. With Dio, read `error.problem` on the `DioException` instead; it works with or without the
interceptor. With package:http, check that the call went through the `ProblemClient`, not a plain `Client`.

## A failed Dio call does not throw

Dio only throws when `validateStatus` rejects the status. If your `BaseOptions` set `validateStatus: (_) => true`, every
response succeeds and no problem is made. Keep Dio's default, or read the response yourself with `problemFromDio`.

## My `ProblemOptions` are ignored with Dio

`error.problem` uses the options of the `ProblemInterceptor` that read the failure. Without the interceptor, it reads
the response with the default options. Add `ProblemInterceptor(options: ...)` to the Dio instance. See
[Dio](dio.md#where-to-add-it).

## The title says "Not Found" or "Bad Gateway"

The body had no title, so the package used the standard reason phrase for the status. To show your own text instead,
set `fallbackTitle` in `ProblemOptions`, or use `serverTitle` where you show it. See
[Getting started](getting-started.md#4-translate-the-fixed-text).

## My server sends its error code in another property

Codes are read from `code` or `errorCode`. Pass your own list: `ProblemOptions(codeKeys: ['reason'])`. Without a code
in the body, the code comes from the status (`Validation`, `NotFound`, `Conflict`, ...).

## `correlationId` is null on Flutter web

The id is read from the body (`correlationId`, `traceId`, `requestId`), then from the `X-Correlation-ID` and
`X-Request-ID` headers. In a browser, a cross-origin response only shows a header the server lists in
`Access-Control-Expose-Headers`. Expose it on the server, or put the id in the body (ASP.NET Core adds `traceId`).

## `errorsFor('email')` is empty

`errorsFor` matches `Email`, `/email` and `#/email`, case ignored, and `Lines[1].Quantity` matches `lines.1.quantity`.
Check the server's names in `problem.fieldErrors`. ASP.NET Core sends them under `errors`, which is read for you.

## Offline, or the server is unreachable

That becomes a problem with status 0 and code `Network`, with the client's error as the `cause`, so the same error
handling covers it. Give its text in the user's language with `networkProblem: NetworkProblemText(...)`.

## A cancelled request shows no problem

On purpose: a cancelled Dio call and an aborted package:http request are passed on unchanged, so cancelling never
shows an error. Catch them as you would without the packages.

## Does it work on every platform?

Yes: Android, iOS, the web (JavaScript and WebAssembly), Windows, macOS and Linux. The core package is pure Dart with
no dependencies.

---

Previous: [API reference](reference.md) · Back to [Getting started](getting-started.md)
