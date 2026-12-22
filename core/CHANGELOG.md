# Changelog

All notable changes to `@masonlab/problem-details` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.

## [Unreleased]

## [0.1.0] - 2026-12-22

### Added

- The framework-free core of `@masonlab/ng-problem-details`: `problemFrom` (any client's status, status text, headers
  and parsed body to an `ApiProblem`), `readProblem` (a failed `fetch` `Response`), `createProblemFetch` (a `fetch`
  that throws `ProblemError` for failures and the `Network` problem when no response arrived, and rethrows cancelled
  requests), `problemOf`, `networkProblem`, `parseProblemBody`, `ProblemError`, and the shared `fieldErrorsFor`,
  `normaliseFieldPath`, `codeForStatus` and `isProblemDetails`.

[Unreleased]: https://github.com/masonlab-one/ng-problem-details/compare/core-v0.1.0...HEAD
[0.1.0]: https://github.com/masonlab-one/ng-problem-details/releases/tag/core-v0.1.0
