# Releasing

This repository ships two npm packages with their own versions and tags:

| Package                                           | Folder  | Tag           | Workflow           | Environment |
| ------------------------------------------------- | ------- | ------------- | ------------------ | ----------- |
| `@masonlab/ng-problem-details` (Angular)          | `lib/`  | `vX.Y.Z`      | `release.yml`      | `npm`       |
| `@masonlab/problem-details` (framework-free core) | `core/` | `core-vX.Y.Z` | `release-core.yml` | `npm`       |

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
    RW->>RW: Fail unless the tag matches the package version
    RW-->>M: Waits for "npm" environment approval
    M->>RW: Approve
    RW->>RW: npm ci, test, build, API report, package lint
    RW->>NPM: npm publish ./dist --provenance --access public<br/>(dist-tag "next" for prereleases)
```

## Before tagging

1. Set the version in `lib/package.json`.
2. If the public API changed, update the API report under `etc/` (`npm run api` shows the difference).
3. Rename `[Unreleased]` in `CHANGELOG.md` to the version and date, and add a fresh `[Unreleased]`.
4. Merge to `main`, then create the GitHub release with tag `vX.Y.Z`.

## Guards

- `main` is protected: pull request and the `node` check required, no force-push.
- The release job refuses tags that are not on `main` or that do not match the package version.
- The `npm` environment needs a maintainer's approval.
- A published npm version cannot be reused, even after it is unpublished.

## Core package

The same flow, with tag `core-vX.Y.Z` and `release-core.yml`, which publishes `core/`. Before tagging, set the version
in `core/package.json`, rename `[Unreleased]` in `core/CHANGELOG.md`, and merge that to `main`. The first release
needs, once, on npm: the package `@masonlab/problem-details` with a trusted publisher for this repository,
`release-core.yml` and the `npm` environment; and on GitHub, `core-v*` added to the `npm` environment's tag rule.
