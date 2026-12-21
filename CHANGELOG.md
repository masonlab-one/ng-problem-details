# Changelog

All notable changes to this project are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.

## [Unreleased]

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

[Unreleased]: https://github.com/masonlab-one/ng-problem-details/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/masonlab-one/ng-problem-details/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/masonlab-one/ng-problem-details/releases/tag/v0.1.0
