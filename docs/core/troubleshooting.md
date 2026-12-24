# Troubleshooting and FAQ

_Step 3 of 3 in the [JavaScript reading order](../README.md#javascript-reading-order)._

Answers to the problems people hit first with `@masonlab/problem-details`. Each links to the page with the full detail.

## `problemOf(error)` returns `undefined`

The error is not an HTTP failure: a bug in your own code, a JSON parse error after a successful response, or a
cancelled request (an `AbortError` is rethrown as it is, on purpose). Rethrow it. With a client other than `fetch`,
build the problem with `problemFrom`; see [With another HTTP client](../flows/any-client.md#with-another-http-client).

## A failed response does not throw

You called the global `fetch`, which resolves on every status. Call the function from `createProblemFetch`, or check
`response.ok` and read the problem with `await readProblem(response)`.

## The title says "Not Found" or "Bad Gateway"

The body had no title, so the package used the standard reason phrase for the status. To show your own text instead,
pass `fallbackTitle`: `createProblemFetch({ fallbackTitle: 'Something went wrong' })`.

## My server sends its error code in another property

Codes are read from `code` or `errorCode`. Pass your own list: `createProblemFetch({ codeKeys: ['reason'] })`. Without a
code in the body, the code comes from the status (`Validation`, `NotFound`, `Conflict`, ...).

## `correlationId` is empty in the browser

The id is read from the body (`correlationId`, `traceId`, `requestId`), then from the `X-Correlation-ID` and
`X-Request-ID` headers. A cross-origin response only shows a header the server lists in
`Access-Control-Expose-Headers`. Expose it on the server, or put the id in the body (ASP.NET Core adds `traceId`).

## Field errors are not found

`fieldErrorsFor(problem, 'email')` matches `Email`, `/email` and `#/email`, case ignored, and `Lines[1].Quantity`
matches `lines.1.quantity`. Check the server's names in `problem.fieldErrors`. ASP.NET Core sends them under `errors`,
which is read for you.

If `problem.fieldErrors` is empty although the body has `errors`, the body was not read as problem details: it needs at
least one of `title`, `type`, `detail` or `code`. A body with none of them is treated as an unknown error body.

## Offline, or the server is unreachable

That becomes a problem with status 0 and code `Network`, so the same error handling covers it. Change its text with
`networkProblem` in the options.

## Does it work in Node.js, Deno and Bun?

Yes. It is plain ES modules with no dependencies, and uses the runtime's `fetch`.

## Can Angular and non-Angular code share error handling?

Yes. The Angular package's `ApiError` extends this package's `ProblemError`, so shared code can call `problemOf` or
read `error.problem` from either. See [Sharing code with an Angular app](../flows/any-client.md#sharing-code-with-an-angular-app).

---

<!-- nav -->

- Previous: [Use it without Angular](../flows/any-client.md)
- [Documentation home](../README.md#javascript-reading-order)
