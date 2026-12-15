# Read a problem in a component

_Step 4 of 7 in the [reading order](../README.md#reading-order)._

## Getting the problem

```mermaid
flowchart TD
    E([any error value]) --> A{"ApiError?"}
    A -->|yes| P1(["error.problem<br/>(from the interceptor)"])
    A -->|no| H{"HttpErrorResponse?"}
    H -->|yes| P2(["toApiProblem(error, options)<br/>(request the interceptor did not handle)"])
    H -->|no| U(["undefined"])
```

`problemOf(error)` works with `subscribe` error callbacks, `catchError`, `httpResource().error()` and `resource()`
errors alike, so a component does not need to know whether the interceptor ran.

```ts
readonly user = httpResource<User>(() => `/api/users/${this.id()}`);
readonly problem = computed(() => problemOf(this.user.error()));
```

## Branching

```mermaid
flowchart TD
    P([problem]) --> C{"problem.code"}
    C -->|Network| OFF["show offline banner, offer retry"]
    C -->|Unauthorized| LOGIN["send to sign-in"]
    C -->|Validation| FORM["apply to form; show the rest as a summary"]
    C -->|"your own, e.g. Email.Taken"| SPEC["feature-specific message"]
    C -->|anything else| GEN["show title and detail, with correlationId for support"]
```

Branch on `code`, never on `type`: `type` is a URI that servers often leave as `about:blank`.

## One field without a form

`fieldErrorsFor(problem, 'email')` returns every message for that field, whatever path style the server used:
`Email`, `$.email`, `#/email` and `/email` all match `email`. Useful for template-driven forms, signal forms or custom
inputs.

---

<!-- nav -->

- Previous: [Normalise a problem](normalise-problem.md)
- [Documentation home](../README.md)
- Next: [Put field errors on a form](apply-to-form.md)
