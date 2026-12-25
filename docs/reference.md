# API reference

_Step 7 of 8 in the [reading order](README.md#reading-order)._

Every export of the package and the behaviour you can rely on. The package has two entry points. The main one needs
only `@angular/common/http`, RxJS and the framework-free core `@masonlab/problem-details`, which it installs; the forms
entry point adds `@angular/forms`, so apps that never use reactive forms do not pull it in.

```mermaid
flowchart LR
    subgraph Main["@masonlab/ng-problem-details"]
        INT["problemDetailsInterceptor"]
        TAP["toApiProblem"]
        PO["problemOf"]
        FEF["fieldErrorsFor"]
        NFP["normaliseFieldPath"]
        CFS["codeForStatus"]
        IPD["isProblemDetails"]
        AE["ApiError"]
        AP["ApiProblem, ProblemDetails,<br/>ProblemOptions"]
    end
    subgraph Forms["@masonlab/ng-problem-details/forms"]
        APF["applyProblemToForm"]
    end

    HTTP[("HttpClient pipeline")] --> INT
    INT --> TAP
    INT --> AE
    TAP --> IPD
    TAP --> CFS
    PO --> TAP
    PO --> AE
    FEF --> NFP
    APF --> NFP
    APF --> AP
```

## Exports you use

| Export                                                                             | Entry point | Role                                                                                      |
| ---------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------- |
| `problemDetailsInterceptor(options)`                                               | main        | Functional interceptor that turns failed responses into `ApiError`.                       |
| `toApiProblem(response, options)`                                                  | main        | Builds an `ApiProblem` from any `HttpErrorResponse`.                                      |
| `problemOf(error, options)`                                                        | main        | Gets the `ApiProblem` from an `ApiError`, an `HttpErrorResponse`, or returns `undefined`. |
| `fieldErrorsFor(problem, field)`                                                   | main        | Messages for one field, whatever path style the server used.                              |
| `normaliseFieldPath(field)`                                                        | main        | Turns any field path into `a.b.0.c` form, lower case.                                     |
| `codeForStatus(status)`                                                            | main        | The default status-to-code table.                                                         |
| `isProblemDetails(value)`                                                          | main        | Type guard for a problem-details-like object.                                             |
| `ApiError`, `ApiProblem`, `ProblemDetails`, `ProblemOptions`, `ProblemTitleSource` | main        | Types.                                                                                    |
| `ProblemError`                                                                     | main        | The base class of `ApiError`, shared with non-Angular code.                               |
| `applyProblemToForm(form, problem, options)`                                       | forms       | Puts field errors on matching controls and returns the rest.                              |

## Behaviour you can rely on

- **One shape for every failure.** Components never parse `HttpErrorResponse` themselves.
- **Never empty.** `title` always has text; offline is a problem (`Network`), not a crash. `titleSource` (`server`,
  `fallback`, `status` or `network`) says where the text came from.
- **Codes, not URIs.** `code` comes from the body or the status; `type` is never used as a code, so comparisons do not
  silently fail.
- **One small dependency** besides Angular and RxJS: the framework-free core, which holds the normalising rules, so an
  Angular app and any other client of the same API read problems the same way. Functional APIs only, tree-shakeable,
  zoneless friendly.

## The framework-free core

`@masonlab/problem-details` works in any JavaScript runtime with `fetch`: browsers, Node.js 18 and later, Deno, Bun,
React, Vue and Svelte apps. The Angular package re-exports the members marked "both".

| Export                                                 | In Angular package | Role                                                                                     |
| ------------------------------------------------------ | ------------------ | ---------------------------------------------------------------------------------------- |
| `createProblemFetch(options)`                          | no                 | A `fetch` that throws `ProblemError` for every failed call; cancelled requests rethrown. |
| `readProblem(response, options)`                       | no                 | The `ApiProblem` in a failed `fetch` `Response`.                                         |
| `problemFrom(source, options)`                         | no                 | The `ApiProblem` from any client's status, status text, headers and parsed body.         |
| `problemOf(error)`                                     | no (Angular's own) | The problem in a `ProblemError`, or `undefined`.                                         |
| `networkProblem(options)`                              | no                 | The `Network` problem (status 0).                                                        |
| `parseProblemBody(text)`                               | no                 | A body's text as JSON, or the text.                                                      |
| `ProblemError`                                         | both               | An `Error` with the `problem`; `ApiError` extends it.                                    |
| `fieldErrorsFor`, `normaliseFieldPath`                 | both               | As above.                                                                                |
| `codeForStatus`, `isProblemDetails`                    | both               | As above.                                                                                |
| `ProblemTitleSource`                                   | both               | Where `ApiProblem.title` came from.                                                      |
| `ApiProblem`, `ProblemDetails`, `ProblemOptions`       | both               | Types.                                                                                   |
| `ProblemSource`, `HeaderReader`, `ProblemFetchOptions` | no                 | Types: the input of `problemFrom`, a header lookup, the options of `createProblemFetch`. |

---

<!-- nav -->

- Previous: [Use it without Angular](flows/any-client.md)
- [Documentation home](README.md)
- Next: [Troubleshooting and FAQ](troubleshooting.md)
