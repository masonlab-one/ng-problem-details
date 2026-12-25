# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.
The three Dart packages are released together with the same version.

## [Unreleased]

## [0.2.0] - 2026-12-25

### Added

- `ApiProblem.titleSource` and the `ProblemTitleSource` enum (`server`, `fallback`, `status`, `network`): where the
  title came from. `ApiProblem.serverTitle` is the title only when the server wrote it, so
  `problem.detail ?? problem.serverTitle ?? l10n.somethingWentWrong` shows the app's own text instead of "Service
  Unavailable". A hand-made `ApiProblem` defaults to `server`.

## [0.1.0] - 2026-12-23

### Added

- `problemFrom` reads any failed response (status, reason phrase, headers, decoded body) into an `ApiProblem`: RFC
  9457 members, a stable `code`, a title that is never empty, field errors from ASP.NET Core, RFC 9457 and RFC 7807
  shapes, the correlation id from the body or a header, and every extension member.
- `ApiProblem.errorsFor` finds a field's messages however its path is written; `normaliseFieldPath`.
- `networkProblem`, `ProblemException`, `problemOf`, `parseProblemBody`, `isProblemDetails`, `codeForStatus` and
  `ProblemOptions` (code keys, correlation id keys and headers, `codeForStatus`, `fallbackTitle`, translated network
  text).
