# API reference

_Step 6 of 7 in the [reading order](README.md#reading-order)._

Every export of the package and the behaviour you can rely on. The package has two entry points. The main one needs
only `@angular/common/http` and RxJS; the forms entry point adds
`@angular/forms`, so apps that never use reactive forms do not pull it in.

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

| Export                                                       | Entry point | Role                                                                                      |
| ------------------------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------- |
| `problemDetailsInterceptor(options)`                         | main        | Functional interceptor that turns failed responses into `ApiError`.                       |
| `toApiProblem(response, options)`                            | main        | Builds an `ApiProblem` from any `HttpErrorResponse`.                                      |
| `problemOf(error, options)`                                  | main        | Gets the `ApiProblem` from an `ApiError`, an `HttpErrorResponse`, or returns `undefined`. |
| `fieldErrorsFor(problem, field)`                             | main        | Messages for one field, whatever path style the server used.                              |
| `normaliseFieldPath(field)`                                  | main        | Turns any field path into `a.b.0.c` form, lower case.                                     |
| `codeForStatus(status)`                                      | main        | The default status-to-code table.                                                         |
| `isProblemDetails(value)`                                    | main        | Type guard for a problem-details-like object.                                             |
| `ApiError`, `ApiProblem`, `ProblemDetails`, `ProblemOptions` | main        | Types.                                                                                    |
| `applyProblemToForm(form, problem, options)`                 | forms       | Puts field errors on matching controls and returns the rest.                              |

## Behaviour you can rely on

- **One shape for every failure.** Components never parse `HttpErrorResponse` themselves.
- **Never empty.** `title` always has text; offline is a problem (`Network`), not a crash.
- **Codes, not URIs.** `code` comes from the body or the status; `type` is never used as a code, so comparisons do not
  silently fail.
- **No dependencies** beyond Angular and RxJS; functional APIs only, tree-shakeable, zoneless friendly.

---

<!-- nav -->

- Previous: [Put field errors on a form](flows/apply-to-form.md)
- [Documentation home](README.md)
- Next: [Troubleshooting and FAQ](troubleshooting.md)
