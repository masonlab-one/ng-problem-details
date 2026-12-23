<p align="center"><img src="https://raw.githubusercontent.com/masonlab-one/problem-details/main/assets/logo.png" alt="MasonLab" width="96"></p>

# @masonlab/ng-problem-details

[![CI](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/masonlab-one/problem-details/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@masonlab/ng-problem-details?label=npm)](https://www.npmjs.com/package/@masonlab/ng-problem-details)
[![npm downloads](https://img.shields.io/npm/dm/@masonlab/ng-problem-details?label=downloads)](https://www.npmjs.com/package/@masonlab/ng-problem-details)
[![Angular](https://img.shields.io/badge/Angular-20%20%7C%2021%20%7C%2022-dd0031)](https://angular.dev/)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue)](https://github.com/masonlab-one/problem-details#licence)
[![Docs](https://img.shields.io/badge/docs-docs.masonlab.one-2563EB)](https://docs.masonlab.one/packages/problem-details/)

One typed error for every failed HTTP call in an Angular app, read from
[RFC 9457 problem details](https://www.rfc-editor.org/rfc/rfc9457) (and RFC 7807 before it), with the server's
validation messages put straight onto your reactive forms.

Without it, every feature parses `HttpErrorResponse` itself: one reads `error.error.title`, another `error.message`, a
third forgets that a failed file download returns its problem as a `Blob`, and offline users see "Http failure response
for (unknown url): 0 Unknown Error".

```ts
this.http.post('/api/users', form.value).subscribe({
  error: (error) => {
    const problem = problemOf(error); // { status: 400, code: 'Validation', title, detail, fieldErrors, correlationId, ... }
    this.formErrors.set(applyProblemToForm(this.form, problem)); // field messages land on the controls
  },
});
```

- **One shape for every failure:** `status`, a stable `code` to branch on, a `title` that is never empty, `detail`,
  `fieldErrors`, the `correlationId` to quote to support, and every extension member.
- **Reads the shapes servers really send:** ASP.NET Core's `errors` dictionary and `traceId`, RFC 9457's `errors`
  array with JSON pointers, RFC 7807's `invalid-params`.
- **Failed downloads too:** reads the problem from JSON, text, `Blob` and `ArrayBuffer` responses.
- **Offline is a problem, not a crash:** a request that never got a response becomes the `Network` problem, with text
  you can translate.
- **Forms:** `applyProblemToForm` puts each message on the matching control (`Lines[1].Quantity`, `#/lines/1/quantity`
  and `lines.1.quantity` all find it) and returns the rest for a summary.
- Small: besides Angular and RxJS, one dependency, its own framework-free core; no decorators, tree-shakeable,
  standalone and zoneless friendly.
- **Not only Angular:** the same rules ship as
  [`@masonlab/problem-details`](https://github.com/masonlab-one/problem-details/tree/main/core#readme) for `fetch`,
  React, Vue, Svelte, Node.js and any HTTP client, so every client of your API reads its errors the same way.

## Install

```bash
npm install @masonlab/ng-problem-details
```

Works with Angular 20, 21 and 22.

## Use

### 1. Add the interceptor

```ts
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { problemDetailsInterceptor } from '@masonlab/ng-problem-details';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([
        // First in the list, so it sees each failure last (after any retry or token refresh).
        problemDetailsInterceptor({ handles: (request) => request.url.startsWith('/api/') }),
        // ...your other interceptors
      ]),
    ),
  ],
};
```

Every failed call it handles now errors with an `ApiError`, whose `problem` is the normalised `ApiProblem`. Leave out
`handles` to handle every request.

### 2. Read the problem

```ts
import { problemOf } from '@masonlab/ng-problem-details';

readonly user = httpResource<User>(() => `/api/users/${this.id()}`);
readonly problem = computed(() => problemOf(this.user.error()));
```

```html
@if (problem(); as problem) {
<p role="alert">
  <strong>{{ problem.title }}</strong> {{ problem.detail }} @if (problem.correlationId) {
  <small>Reference: {{ problem.correlationId }}</small>
  }
</p>
}
```

`problemOf` also accepts a raw `HttpErrorResponse`, so it works in code the interceptor does not cover. Branch on
`code`, never on `type`:

```ts
const problem = problemOf(error);
if (problem?.code === 'Network') {
  /* offline */
}
if (problem?.code === 'Email.Taken') {
  /* your server's own code */
}
```

### 3. Put field errors on a form

```ts
import { applyProblemToForm } from '@masonlab/ng-problem-details/forms';

save(): void {
  this.http.post('/api/orders', this.form.getRawValue()).subscribe({
    error: (error) => {
      // Each control gets { server: ['message', ...] }; the messages that fit no control come back.
      this.summary.set(applyProblemToForm(this.form, problemOf(error)));
    },
  });
}
```

```html
<input formControlName="email" />
@for (message of form.controls.email.errors?.['server']; track message) {
<small class="error">{{ message }}</small>
}
```

The server error clears itself the next time the user changes the value. Not using a form? `fieldErrorsFor(problem,
'email')` gives one field's messages.

## What you get

| `ApiProblem` member | From                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `status`            | The HTTP status; `0` when no response arrived.                                                              |
| `type`              | The body's `type`, or `about:blank`.                                                                        |
| `code`              | The body's `code` or `errorCode`, else from the status (table below), else `Network`.                       |
| `title`             | The body's `title`, else the status text, else the standard reason phrase. Never empty.                     |
| `detail`            | The body's `detail`.                                                                                        |
| `instance`          | The body's `instance`.                                                                                      |
| `fieldErrors`       | `errors` (dictionary or array) and `invalid-params`, by field. Messages without a field: key `''`.          |
| `correlationId`     | The body's `correlationId`, `traceId` or `requestId`, else the `X-Correlation-ID` or `X-Request-ID` header. |
| `extensions`        | Every other body member.                                                                                    |

| Status    | `code`            |
| --------- | ----------------- |
| 0         | `Network`         |
| 400, 422  | `Validation`      |
| 401       | `Unauthorized`    |
| 403       | `Forbidden`       |
| 404       | `NotFound`        |
| 409       | `Conflict`        |
| 429       | `TooManyRequests` |
| any other | `Unexpected`      |

## Options

`problemDetailsInterceptor(options)`, `problemOf(error, options)` and `toApiProblem(response, options)` take the same
options; all are optional.

| Option                 | Default                                      | What it does                                   |
| ---------------------- | -------------------------------------------- | ---------------------------------------------- |
| `handles`              | every request                                | Which requests the interceptor handles.        |
| `codeKeys`             | `['code', 'errorCode']`                      | Body members that carry the code.              |
| `codeForStatus`        | the table above                              | The code for a problem without one.            |
| `correlationIdKeys`    | `['correlationId', 'traceId', 'requestId']`  | Body members that carry the correlation id.    |
| `correlationIdHeaders` | `['X-Correlation-ID', 'X-Request-ID']`       | Headers tried when the body has none.          |
| `fallbackTitle`        | the status text, else the reason phrase      | The title when the body has none.              |
| `networkProblem`       | "The server could not be reached" + a detail | The title and detail of the `Network` problem. |

`applyProblemToForm(form, problem, { errorKey: 'server', markAsTouched: true })`.

## Without Angular

```ts
import { createProblemFetch, problemOf } from '@masonlab/problem-details';

const api = createProblemFetch();
try {
  await api('/api/users', { method: 'POST', body });
} catch (error) {
  const problem = problemOf(error); // the same ApiProblem as above
}
```

See [Use it without Angular](https://docs.masonlab.one/packages/problem-details/flows/any-client/) for `fetch`,
axios and other clients.

## Dart and Flutter

The same rules ship for Dart and Flutter on pub.dev, so a mobile app reads your API's errors exactly as the web app
does:

| Package                                                                                   | Use it with                                   |
| ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| [`masonlab_problem_details`](https://pub.dev/packages/masonlab_problem_details)           | Any client; pure Dart, no deps                |
| [`masonlab_problem_details_http`](https://pub.dev/packages/masonlab_problem_details_http) | [package:http](https://pub.dev/packages/http) |
| [`masonlab_problem_details_dio`](https://pub.dev/packages/masonlab_problem_details_dio)   | [Dio](https://pub.dev/packages/dio)           |

```dart
final dio = Dio()..interceptors.add(ProblemInterceptor());
try {
  await dio.post<void>('/api/users', data: user);
} on DioException catch (error) {
  final problem = error.problem; // the same ApiProblem: status, code, title, fieldErrors, correlationId
}
```

See [Dart and Flutter](https://docs.masonlab.one/packages/problem-details/dart/getting-started/) for both clients.

## The server side

Any server that writes RFC 9457 or RFC 7807 problem details works. ASP.NET Core's `AddProblemDetails()` with
`[ApiController]` (or `Results.ValidationProblem`) already sends `errors` and `traceId`. To let the client branch on your
own error codes, add a `code` extension member (for example `problem.Extensions["code"] = "Email.Taken"`).

## Contributing

Issues and pull requests are welcome; see
[CONTRIBUTING.md](https://github.com/masonlab-one/problem-details/blob/main/CONTRIBUTING.md). Report security issues
privately, as [SECURITY.md](https://github.com/masonlab-one/problem-details/blob/main/SECURITY.md) explains.

## Licence

Licensed under either of

- Apache License, Version 2.0 ([LICENSE-APACHE](https://github.com/masonlab-one/problem-details/blob/main/LICENSE-APACHE))
- MIT license ([LICENSE-MIT](https://github.com/masonlab-one/problem-details/blob/main/LICENSE-MIT))

at your option. Unless you explicitly state otherwise, any contribution you submit for inclusion in this package is
dual licensed as above, without any additional terms or conditions.
