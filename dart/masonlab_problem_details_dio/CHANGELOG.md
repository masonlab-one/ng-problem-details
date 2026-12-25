# Changelog

All notable changes to this package are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Before 1.0.0, a minor version may change the public API.
The three Dart packages are released together with the same version.

## [Unreleased]

## [0.2.0] - 2026-12-25

### Changed

- Needs `masonlab_problem_details` 0.2.0, so problems carry `titleSource` and `serverTitle`.

## [0.1.0] - 2026-12-23

### Added

- `ProblemInterceptor`: puts a `ProblemException` on every failed Dio call, reading JSON, text, bytes and streamed
  bodies; no response is the `Network` problem; cancelled calls pass unchanged.
- `error.problem` on `DioException`, and `problemFromDio`.
