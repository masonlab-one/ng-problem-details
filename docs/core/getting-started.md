# Getting started

_Step 1 of 3 in the [JavaScript reading order](../README.md#javascript-reading-order)._

Start here for `@masonlab/problem-details`, the package for any JavaScript client: React, Vue, Svelte, plain
TypeScript, Node.js, Deno or Bun. This page takes one failed request from the server to a message on screen. For
Angular, use `@masonlab/ng-problem-details` and its [Getting started](../getting-started.md) instead.

## Requirements

- A runtime with `fetch` (every current browser, Node.js 18 and later, Deno, Bun) for `createProblemFetch` and
  `readProblem`. `problemFrom`, for any other HTTP client, needs nothing.
- ES modules. The package has no dependencies.
- An API that sends RFC 9457 problem details, such as ASP.NET Core with `AddProblemDetails()`. Other error bodies
  still become a problem, with a code and title from the status.

## The journey

```mermaid
flowchart LR
    S1["1. Install"] --> S2["2. Make a problem fetch"]
    S2 --> S3["3. A call fails"]
    S3 --> S4["4. Read the problem"]
    S4 --> S5["5. Show it"]
```

## 1. Install

```bash
npm install @masonlab/problem-details
```

## 2. Make a problem fetch

`createProblemFetch` returns a `fetch` that throws on a failed response. Make one for your app and use it in place of
`fetch`:

```ts
import { createProblemFetch } from '@masonlab/problem-details';

export const api = createProblemFetch({ fallbackTitle: 'Something went wrong' });
```

It passes a successful `Response` through untouched. Pass `fetch` in the options to wrap another one, such as a
`fetch` that adds a token.

## 3. A call fails

The server answers a request with a problem:

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
X-Correlation-Id: abc-123

{ "title": "One or more validation errors occurred.", "status": 400, "code": "Email.Taken",
  "errors": { "Email": ["Email is already taken."] } }
```

`api` throws a `ProblemError`. A request that got no response (offline, DNS, CORS) throws one too, with status 0 and
code `Network`. A cancelled request rethrows the `AbortError`, so cancelling never shows an error.

## 4. Read the problem

`problemOf` returns the normalised `ApiProblem` from any error, or `undefined` when it is not an HTTP failure:

```ts
import { fieldErrorsFor, problemOf } from '@masonlab/problem-details';

try {
  const response = await api('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  return (await response.json()) as User;
} catch (error) {
  const problem = problemOf(error);
  if (!problem) throw error;
  // problem.status 400, problem.code 'Email.Taken', problem.correlationId 'abc-123'
  // fieldErrorsFor(problem, 'email') → ['Email is already taken.']
}
```

Branch on `problem.code`: your server's own code when the body has one (`code` or `errorCode`), otherwise one from the
status (`Validation`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `TooManyRequests`, `Unexpected`).

## 5. Show it

Put field errors next to their inputs and the rest in one message:

```ts
const emailError = fieldErrorsFor(problem, 'email')[0];
showToast(problem.title, problem.detail);
```

`fieldErrorsFor` matches `Email`, `email` and `/email` alike, so server and client may name fields differently.
`problem.title` is always set: the server's title, else `fallbackTitle`, else the standard reason phrase.

The next page, [Use it without Angular](../flows/any-client.md), covers other HTTP clients such as axios, reading a
response from your own `fetch`, and code shared with an Angular app.

---

<!-- nav -->

- [Documentation home](../README.md#javascript-reading-order)
- Next: [Use it without Angular](../flows/any-client.md)
