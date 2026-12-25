# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.

## [Unreleased]

## [0.3.0] - 2026-12-25

### Added

- Re-exports the core's `ProblemTitleSource`. Problems now carry `titleSource`, so an app can tell a title the server
  wrote from one the package filled in. Needs `@masonlab/problem-details` 0.2.0, which it now depends on.

## [0.2.0] - 2026-12-22

### Changed
- Built on the new framework-free core, [`@masonlab/problem-details`](https://www.npmjs.com/package/@masonlab/problem-details),
  which it installs as a dependency. The normalising rules moved there unchanged, so `toApiProblem`, `problemOf` and
  the interceptor return the same problems as before.
- `ApiError` now extends the core's `ProblemError`, so code shared with non-Angular clients can catch both the same
  way. `error.problem`, `error.response` and the message are unchanged.
- `problemOf` also reads any other `ProblemError`.

### Added
- Re-exports `ProblemError` from the core.

## [0.1.1] - 2026-12-21

### Added
- `ProblemOptions.fallbackTitle`: the title for a problem whose body has none, instead of the status text or the
  standard reason phrase. A body title still wins; a blank value is ignored.

### Changed
- Every source file exports one unit, checked by a new test. No change to the public API.

## [0.1.0] - 2026-12-14

### Added
- `problemDetailsInterceptor(options)`: every failed call it handles errors with an `ApiError` carrying a normalised
  `ApiProblem`. Reads JSON, text, `Blob` and `ArrayBuffer` error bodies; `handles` narrows it to your own API.
- `ApiProblem`: `status`, `type`, `code`, `title` (never empty), `detail`, `instance`, `fieldErrors`, `correlationId`
  and `extensions`. A request without a response becomes the `Network` problem.
- Field errors from ASP.NET Core's `errors` dictionary, RFC 9457's `errors` array with JSON pointers and RFC 7807's
  `invalid-params`.
- `problemOf`, `toApiProblem`, `fieldErrorsFor`, `normaliseFieldPath`, `isProblemDetails` and `codeForStatus`.
- `@masonlab/ng-problem-details/forms`: `applyProblemToForm` puts field errors on reactive form controls and returns
  the messages that matched none.
- Supports Angular 20, 21 and 22; no decorators, no dependencies besides Angular and RxJS. Published with npm
  provenance.

[Unreleased]: https://github.com/masonlab-one/problem-details/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/masonlab-one/problem-details/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/masonlab-one/problem-details/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/masonlab-one/problem-details/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/masonlab-one/problem-details/releases/tag/v0.1.0
