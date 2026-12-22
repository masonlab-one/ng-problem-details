<p align="center"><img src="https://raw.githubusercontent.com/masonlab-one/ng-problem-details/main/assets/logo.png" alt="MasonLab" width="96"></p>

# @masonlab/problem-details

[![npm](https://img.shields.io/npm/v/@masonlab/problem-details?label=npm)](https://www.npmjs.com/package/@masonlab/problem-details)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue)](https://github.com/masonlab-one/ng-problem-details#licence)
[![Docs](https://img.shields.io/badge/docs-docs.masonlab.one-2563EB)](https://docs.masonlab.one/packages/ng-problem-details/)

One normalised error for every failed HTTP call, read from
[RFC 9457 problem details](https://www.rfc-editor.org/rfc/rfc9457) (and RFC 7807 before it), in any JavaScript app:
`fetch`, React, Vue, Svelte, Node.js, Deno, Bun or any HTTP client. No dependencies.

```ts
import { createProblemFetch, fieldErrorsFor, problemOf } from '@masonlab/problem-details';

const api = createProblemFetch();

try {
  await api('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
} catch (error) {
  const problem = problemOf(error); // { status: 400, code: 'Validation', title, detail, fieldErrors, correlationId, ... }
  const emailErrors = fieldErrorsFor(problem, 'email'); // finds "Email", "#/email" and "$.email" alike
}
```

- **One shape for every failure:** `status`, a stable `code` to branch on, a `title` that is never empty, `detail`,
  `fieldErrors`, the `correlationId` to quote to support, and every extension member.
- **Reads the shapes servers really send:** ASP.NET Core's `errors` dictionary and `traceId`, RFC 9457's `errors`
  array with JSON pointers, RFC 7807's `invalid-params`, JSON or plain-text bodies.
- **Offline is a problem, not a crash:** a request that got no response becomes the `Network` problem, with text you
  can translate. A cancelled request is rethrown as it is.
- **Any client:** `createProblemFetch` wraps `fetch`, `readProblem` reads a failed `Response`, and `problemFrom` takes
  the status, headers and body from axios, ky or any other client.

Building with Angular? [`@masonlab/ng-problem-details`](https://www.npmjs.com/package/@masonlab/ng-problem-details)
adds an `HttpClient` interceptor and puts field errors on reactive forms, on top of this package.

## Install

```bash
npm install @masonlab/problem-details
```

ES modules only. Needs a runtime with `fetch` for `createProblemFetch` and `readProblem` (every current browser,
Node.js 18 and later); `problemFrom` needs nothing.

## Documentation

[Use it without Angular](https://docs.masonlab.one/packages/ng-problem-details/flows/any-client/) walks through
`fetch`, other clients and shared code; the
[API reference](https://docs.masonlab.one/packages/ng-problem-details/reference/) lists every export and option.

## Licence

Licensed under either of [Apache License, Version 2.0](https://github.com/masonlab-one/ng-problem-details/blob/main/LICENSE-APACHE)
or [MIT license](https://github.com/masonlab-one/ng-problem-details/blob/main/LICENSE-MIT), at your option.
