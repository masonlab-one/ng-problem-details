# Security policy

## Supported versions

Only the latest released version on npm gets security fixes. Before 1.0.0, that is the latest 0.x release.

## Reporting a vulnerability

Please **don't** open a public issue. Report it privately through GitHub's
[private vulnerability reporting](https://github.com/masonlab-one/ng-problem-details/security/advisories/new).

Include what you found, how to reproduce it, and which version it affects. We aim to reply within 5 working days and to
agree a disclosure date with you.

## Scope

In scope: the `@masonlab/ng-problem-details` package in this repository.

## Showing problems to users

The package passes the server's `title`, `detail` and field messages through as plain text. Angular's interpolation
escapes them; never bind them with `[innerHTML]` or `bypassSecurityTrust*`. Keep stack traces and internal details out
of the problem details your server writes in production.

## Verifying a package

Every release is published from this repository's `release` workflow with npm provenance. Check it with
`npm audit signatures`, or on the package's npm page.
