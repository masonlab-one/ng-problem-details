# Normalise a problem

_Step 3 of 8 in the [reading order](../README.md#reading-order)._

`toApiProblem(response, options)` reads any `HttpErrorResponse` and returns one `ApiProblem`. The interceptor and
`problemOf` both use it.

## Example

What `toApiProblem` returns for three typical server answers. This runs as a plain test, with no Angular app.

```ts
import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { toApiProblem } from '@masonlab/ng-problem-details';

// 1. ASP.NET Core ValidationProblemDetails
const validation = new HttpErrorResponse({
  status: 400,
  url: '/api/customers',
  headers: new HttpHeaders({ 'x-correlation-id': 'req-7f3a' }),
  error: {
    type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
    title: 'One or more validation errors occurred.',
    status: 400,
    errors: { Email: ['Email is required.'], 'Address.City': ['City is too long.'] },
  },
});

// 2. A problem with your own error code
const taken = new HttpErrorResponse({
  status: 409,
  error: { title: 'Email already used', status: 409, code: 'Customer.EmailTaken', traceId: '00-4bf9-01' },
});

// 3. No server answer at all (offline, CORS, DNS)
const offline = new HttpErrorResponse({ status: 0, error: new ProgressEvent('error') });

for (const response of [validation, taken, offline]) {
  const problem = toApiProblem(response);
  console.log(problem.code, '|', problem.title, '|', JSON.stringify(problem.fieldErrors), '|', problem.correlationId);
}
```

Output. Field names keep the server's spelling here; `fieldErrorsFor` and `applyProblemToForm` match them to `email`
and `address.city`.

```text
Validation | One or more validation errors occurred. | {"Email":["Email is required."],"Address.City":["City is too long."]} | req-7f3a
Customer.EmailTaken | Email already used | {} | 00-4bf9-01
Network | The server could not be reached | {} | undefined
```

## Flow

```mermaid
flowchart TD
    R([HttpErrorResponse]) --> S0{"status 0?<br/>(no response: offline, CORS, aborted)"}
    S0 -->|yes| NET(["code Network, title and detail from<br/>networkProblem, correlation id from headers"])
    S0 -->|no| PD{"body is an object with title,<br/>type, detail or code?"}
    PD -->|yes| B["use it as the problem body"]
    PD -->|no| NB["no body: build from the status"]
    B --> FIELDS
    NB --> FIELDS
    FIELDS["status: response status<br/>type: body type, else about:blank<br/>code: first codeKeys member, else codeForStatus<br/>title: body title, else fallbackTitle,<br/>else status text, else reason phrase<br/>detail, instance: body, if not blank<br/>fieldErrors: errors and invalid-params<br/>correlationId: first correlationIdKeys member, else header<br/>extensions: every other body member"]
    FIELDS --> P([ApiProblem])
```

## Title

```mermaid
flowchart LR
    T1{"body.title not blank?"} -->|yes| A1(["body title<br/>titleSource: server"])
    T1 -->|no| TF{"fallbackTitle set<br/>and not blank?"}
    TF -->|yes| AF(["fallbackTitle<br/>titleSource: fallback"])
    TF -->|no| T2{"statusText not blank,<br/>not 'OK', not 'Unknown Error'?"}
    T2 -->|yes| A2(["status text<br/>titleSource: status"])
    T2 -->|no| T3{"standard reason phrase<br/>for the status?"}
    T3 -->|yes| A3(["e.g. 'Unprocessable Content'<br/>titleSource: status"])
    T3 -->|no| A4(["'Request failed'<br/>titleSource: status"])
```

HTTP/2 has no status text, and Angular fills in `OK`; that is ignored so a 500 never reads "OK".

To keep HTTP wording off the page, or to translate it, set `fallbackTitle`: a problem without a body title then reads
that text instead of the status text or reason phrase.

`titleSource` records which branch gave the title, and is `network` for a request that got no response. Show `title`
only when it is `server` to fall back to your own text per status or per language at the place you show the problem.

```ts
problemDetailsInterceptor({ fallbackTitle: 'Something went wrong' });
```

## Code

1. The first of `codeKeys` (default `code`, `errorCode`) that is a non-blank string or a number.
2. Else `codeForStatus(status)`: 400 and 422 `Validation`, 401 `Unauthorized`, 403 `Forbidden`, 404 `NotFound`,
   409 `Conflict`, 429 `TooManyRequests`, anything else `Unexpected`.
3. Status 0 is always `Network`.

## Field errors

All three shapes are read, and merged by field name:

| Server sends               | Example                                                         | Becomes                    |
| -------------------------- | --------------------------------------------------------------- | -------------------------- |
| ASP.NET Core dictionary    | `"errors": { "Email": ["Taken"] }`                              | `{ Email: ['Taken'] }`     |
| RFC 9457 array             | `"errors": [{ "pointer": "#/email", "detail": "Taken" }]`       | `{ '#/email': ['Taken'] }` |
| Array with other names     | `{ "field": "email", "message": "Taken" }` or `name` / `reason` | `{ email: ['Taken'] }`     |
| Plain strings in the array | `"errors": ["Out of stock"]`                                    | `{ '': ['Out of stock'] }` |
| RFC 7807                   | `"invalid-params": [{ "name": "email", "reason": "Taken" }]`    | `{ email: ['Taken'] }`     |

Keys are kept as the server sent them; matching to controls normalises them later
([Put field errors on a form](apply-to-form.md)). Empty messages are dropped.

## Correlation id

The body wins (the id the server logged), from `correlationIdKeys` (default `correlationId`, `traceId`, `requestId`).
Otherwise the first header in `correlationIdHeaders` (default `X-Correlation-ID`, `X-Request-ID`), which covers
responses written by a gateway rather than your app.

---

<!-- nav -->

- Previous: [Intercept a failed request](intercept-failure.md)
- [Documentation home](../README.md)
- Next: [Read a problem in a component](read-problem.md)
