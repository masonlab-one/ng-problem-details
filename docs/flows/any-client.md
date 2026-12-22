# Use it without Angular

_Step 6 of 8 in the [reading order](../README.md#reading-order)._

The rules that turn a failed response into an `ApiProblem` live in a framework-free package,
`@masonlab/problem-details`. The Angular package is a thin layer over it. Use the core directly in React, Vue, Svelte,
plain TypeScript, Node.js, Deno or Bun, so every client of your API reads its errors the same way.

```bash
npm install @masonlab/problem-details
```

It has no dependencies and needs a runtime with `fetch` (every current browser, Node.js 18 and later).

## Flow

```mermaid
sequenceDiagram
    autonumber
    participant UI as Your code
    participant PF as createProblemFetch
    participant F as fetch
    participant API as Server

    UI->>PF: api('/api/users', init)
    PF->>F: fetch(input, init)
    alt no response (offline, CORS, DNS)
        F-->>PF: rejects with TypeError
        PF-->>UI: throws ProblemError (status 0, code Network)
    else cancelled
        F-->>PF: rejects with AbortError
        PF-->>UI: rethrows the AbortError
    else response
        F->>API: request
        API-->>F: response
        F-->>PF: Response
        alt response.ok
            PF-->>UI: the Response, untouched
        else failure
            PF->>PF: readProblem reads the body once
            PF-->>UI: throws ProblemError with the ApiProblem
        end
    end
```

## With fetch

```ts
import { createProblemFetch, fieldErrorsFor, problemOf } from '@masonlab/problem-details';

const api = createProblemFetch({ fallbackTitle: 'Something went wrong' });

try {
  const response = await api('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  return (await response.json()) as User;
} catch (error) {
  const problem = problemOf(error);
  if (!problem) throw error; // not an HTTP failure, or a cancelled request
  showToast(problem.title, problem.detail);
  emailError = fieldErrorsFor(problem, 'email')[0];
}
```

`createProblemFetch` takes the same options as the Angular interceptor (`codeKeys`, `codeForStatus`,
`correlationIdKeys`, `correlationIdHeaders`, `fallbackTitle`, `networkProblem`), plus `fetch` to wrap another
`fetch` (one that adds a token, for example).

To keep your own `fetch` calls, read the problem only when a response fails:

```ts
const response = await fetch('/api/orders/42');
if (!response.ok) {
  const problem = await readProblem(response);
}
```

## With another HTTP client

`problemFrom` takes what any client reports: the status, the status text, the headers (anything with a
`get(name)` method) and the parsed body. With axios:

```ts
import { problemFrom } from '@masonlab/problem-details';

function problemOfAxios(error: AxiosError) {
  return problemFrom({
    status: error.response?.status ?? 0,
    statusText: error.response?.statusText,
    headers: { get: (name) => error.response?.headers[name.toLowerCase()] as string | undefined },
    body: error.response?.data,
  });
}
```

Status 0 gives the `Network` problem, so a request that got no response needs no special case.

## Sharing code with an Angular app

`ApiError`, the error the Angular interceptor throws, extends the core's `ProblemError`. Code shared between an
Angular app and another client can catch `ProblemError` and read `error.problem` from either.

---

<!-- nav -->

- Previous: [Put field errors on a form](apply-to-form.md)
- [Documentation home](../README.md)
- Next: [API reference](../reference.md)
