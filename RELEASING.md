# Releasing

This repository ships two npm packages and three Dart packages, with their own versions and tags:

| Package                                           | Folder                                | Tag                                    | Workflow           | Environment |
| ------------------------------------------------- | ------------------------------------- | -------------------------------------- | ------------------ | ----------- |
| `@masonlab/ng-problem-details` (Angular)          | `lib/`                                | `vX.Y.Z`                               | `release.yml`      | `npm`       |
| `@masonlab/problem-details` (framework-free core) | `core/`                               | `core-vX.Y.Z`                          | `release-core.yml` | `npm`       |
| `masonlab_problem_details` (Dart core)            | `dart/masonlab_problem_details/`      | `masonlab_problem_details-vX.Y.Z`      | `release-dart.yml` | `pub.dev`   |
| `masonlab_problem_details_http`                   | `dart/masonlab_problem_details_http/` | `masonlab_problem_details_http-vX.Y.Z` | `release-dart.yml` | `pub.dev`   |
| `masonlab_problem_details_dio`                    | `dart/masonlab_problem_details_dio/`  | `masonlab_problem_details_dio-vX.Y.Z`  | `release-dart.yml` | `pub.dev`   |

The Angular package depends on the core. When a release of the Angular package needs a new core, release the core
first and wait until it is on npm.

How a change reaches npm. No token is stored; publishing uses npm trusted publishing and attaches a provenance
statement that links the package to the workflow run.

## Flow

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Contributor
    actor M as Maintainer
    participant GH as GitHub
    participant CI as ci workflow
    participant RW as release workflow
    participant NPM as npm registry

    Dev->>GH: Pull request to main
    GH->>CI: format, lint, typecheck, test, build,<br/>API report, publint and attw, pack
    CI-->>GH: required check "node"
    M->>GH: Squash-merge
    M->>GH: Create release with tag vX.Y.Z on main
    GH->>RW: push tag v*
    RW->>RW: Fail unless the tag is on main
    RW->>RW: Fail unless the tag matches the package version and the changelog has it
    RW->>RW: npm ci, format, lint, typecheck, test, build, API report, package lint
    RW-->>M: Waits for "npm" environment approval
    M->>RW: Approve
    RW->>RW: npm ci, build
    RW->>NPM: npm publish ./dist --provenance --access public<br/>(dist-tag "next" for prereleases)
```

## Before tagging

1. Set the version in `lib/package.json`.
2. If the public API changed, update the API report under `etc/` (`npm run api` shows the difference).
3. Rename `[Unreleased]` in `CHANGELOG.md` to the version and date, and add a fresh `[Unreleased]`.
4. Merge to `main`, then create the GitHub release with tag `vX.Y.Z`.

## Guards

- `main` is protected: pull request and the `node` check required, no force-push.
- The `verify` job refuses tags that are not on `main`, do not match the package version or have no changelog section,
  then runs every check.
- The `npm` environment asks for a maintainer's approval only after `verify` has passed.
- A published npm version cannot be reused, even after it is unpublished.
- After a release is published, the `issues` workflow comments the version on the issues fixed in it and closes them.
  An issue closes on the release of the package its `area:` label names.

## Core package

The same flow, with tag `core-vX.Y.Z` and `release-core.yml`, which publishes `core/`. Before tagging, set the version
in `core/package.json`, rename `[Unreleased]` in `core/CHANGELOG.md`, and merge that to `main`. The first release
needs, once, on npm: the package `@masonlab/problem-details` with a trusted publisher for this repository,
`release-core.yml` and the `npm` environment; and on GitHub, `core-v*` added to the `npm` environment's tag rule.

## Dart packages

The three Dart packages in `dart/` share one version and are released together, core first. Each has its own tag,
`<package>-vX.Y.Z`, which `release-dart.yml` checks (on `main`, matching that package's `pubspec.yaml` version and
`CHANGELOG.md` section, all Dart checks green) before the `pub.dev` environment approval publishes it with pub.dev
automated publishing.

1. Set the same version in the three `pubspec.yaml` files, and raise the core constraint in the http and dio
   packages when they need the new core.
2. Rename `[Unreleased]` in the three `CHANGELOG.md` files to the version and date.
3. Merge to `main`, create the release `masonlab_problem_details-vX.Y.Z`, approve it, and wait until it is on pub.dev.
4. Create `masonlab_problem_details_http-vX.Y.Z` and `masonlab_problem_details_dio-vX.Y.Z`, and approve both.

The first release needs, once: each package published by hand (`dart pub publish` in its folder) and moved to the
`masonlab.one` publisher; automated publishing turned on for each on pub.dev with this repository, the tag pattern
`<package>-v{{version}}` and the environment `pub.dev`; and on GitHub, the `pub.dev` environment with a required
reviewer and the tag rules `masonlab_problem_details*-v*`.
