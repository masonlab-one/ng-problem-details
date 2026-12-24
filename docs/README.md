# @masonlab/ng-problem-details documentation

How the package works, from first install to every flow inside it. New here? Go to
[Getting started](getting-started.md). The project [README](https://github.com/masonlab-one/problem-details#readme)
has the short pitch and quick reference.

## Reading order

New to the package? Read [Getting started](getting-started.md) first. It walks the whole journey and links each
step to its flow page; every page ends with links to the previous and next page in this order.

| Step | Page                                                     | What it covers                                                                                 |
| ---- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 1    | [Getting started](getting-started.md)                    | Start here: install to first end-to-end use, one step at a time, with links to each flow.      |
| 2    | [Intercept a failed request](flows/intercept-failure.md) | `problemDetailsInterceptor`: from `HttpErrorResponse` to `ApiError`, including blobs and text. |
| 3    | [Normalise a problem](flows/normalise-problem.md)        | `toApiProblem`: status, code, title, field errors, correlation id.                             |
| 4    | [Read a problem in a component](flows/read-problem.md)   | `problemOf`, `fieldErrorsFor` and branching on `code`.                                         |
| 5    | [Put field errors on a form](flows/apply-to-form.md)     | `applyProblemToForm`: matching field paths to controls.                                        |
| 6    | [Use it without Angular](flows/any-client.md)            | `@masonlab/problem-details`: the same problems from `fetch`, React, Vue, Node or any client.   |
| 7    | [API reference](reference.md)                            | Every public type, setting and option in one place, and the behaviour you can rely on.         |
| 8    | [Troubleshooting and FAQ](troubleshooting.md)            | Fixes for the errors people hit first, and answers to common questions.                        |

## JavaScript reading order

`@masonlab/problem-details`, for React, Vue, Svelte, plain TypeScript, Node.js, Deno or Bun, has its own short path:

| Step | Page                                               | What it covers                                                              |
| ---- | -------------------------------------------------- | --------------------------------------------------------------------------- |
| 1    | [Getting started](core/getting-started.md)         | Start here: install to a failed request read and shown, one step at a time. |
| 2    | [Use it without Angular](flows/any-client.md)      | `createProblemFetch`, `readProblem`, other HTTP clients and shared code.    |
| 3    | [Troubleshooting and FAQ](core/troubleshooting.md) | Fixes for the problems people hit first, and answers to common questions.   |

## Dart and Flutter

The same rules for Dart and Flutter apps, in three pub.dev packages, with their own reading order:

| Step | Page                                               | What it covers                                                                        |
| ---- | -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 1    | [Getting started](dart/getting-started.md)         | Start here: pick the package for your client, turn failures into problems, show them. |
| 2    | [Use package:http with Dart](dart/http.md)         | `ProblemClient`: wrap the client you have, or read a response yourself.               |
| 3    | [Use Dio with Dart](dart/dio.md)                   | `ProblemInterceptor` and `error.problem`.                                             |
| 4    | [API reference](dart/reference.md)                 | Every public type and option of the three packages.                                   |
| 5    | [Troubleshooting and FAQ](dart/troubleshooting.md) | Fixes for the problems people hit first, and answers to common questions.             |

## Terms

- **Problem details:** an error body as defined by RFC 9457 (and RFC 7807 before it): `type`, `title`, `status`,
  `detail`, `instance`, plus extension members.
- **`ApiProblem`:** this library's normalised shape, the same for every failure.
- **`ApiError`:** the `Error` the interceptor throws, carrying the `ApiProblem` and the original response. It extends
  `ProblemError`, the core package's error.
- **Core:** `@masonlab/problem-details`, the framework-free package the Angular one is built on.
- **Code:** a stable string to branch on (`Validation`, `Network`, or your server's own such as `Email.Taken`).
- **Field path:** how a server names a field: `Lines[1].Quantity`, `#/lines/1/quantity` or `lines.1.quantity`.
