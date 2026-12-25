# Changelog

All notable changes to `@masonlab/problem-details` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.

## [Unreleased]

## [0.2.0] - 2026-12-25

### Added

- `ApiProblem.titleSource` (`server`, `fallback`, `status` or `network`) and the `ProblemTitleSource` type: where the
  title came from. Show `title` only when it is `server` to put your own text, per status or per language, in place of
  protocol wording such as "Service Unavailable". `problemFrom` and `networkProblem` always set it; a test that
  compares a whole problem with `toEqual` now needs it too.

## [0.1.0] - 2026-12-22

### Added

- The framework-free core of `@masonlab/ng-problem-details`: `problemFrom` (any client's status, status text, headers
  and parsed body to an `ApiProblem`), `readProblem` (a failed `fetch` `Response`), `createProblemFetch` (a `fetch`
  that throws `ProblemError` for failures and the `Network` problem when no response arrived, and rethrows cancelled
  requests), `problemOf`, `networkProblem`, `parseProblemBody`, `ProblemError`, and the shared `fieldErrorsFor`,
  `normaliseFieldPath`, `codeForStatus` and `isProblemDetails`.

[Unreleased]: https://github.com/masonlab-one/problem-details/compare/core-v0.2.0...HEAD
[0.2.0]: https://github.com/masonlab-one/problem-details/compare/core-v0.1.0...core-v0.2.0
[0.1.0]: https://github.com/masonlab-one/problem-details/releases/tag/core-v0.1.0
