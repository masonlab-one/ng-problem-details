# Troubleshooting and FAQ

_Step 8 of 8 in the [reading order](README.md#reading-order)._

Answers to the problems people hit first. Each links to the page with the full detail.

## `problemOf(error)` returns `undefined`

The error did not come through the interceptor, or is not an HTTP error at all. Check that
`problemDetailsInterceptor()` is in `withInterceptors([...])` and that its `handles` option matches the request URL.
`problemOf` also accepts a plain `HttpErrorResponse`, so it works without the interceptor too. See
[Read a problem in a component](flows/read-problem.md).

## A failure the retry interceptor recovers from still shows an error

Put `problemDetailsInterceptor` **first** in the list. Interceptors see failures in reverse order, so the first one
sees a failure last, after a retry or a token refresh had its chance. See
[Intercept a failed request](flows/intercept-failure.md#where-to-put-it).

## The title says "OK" or "Unknown Error"

It no longer does: HTTP/2 has no status text and Angular fills in `OK`, so the package ignores that and uses the
standard reason phrase for the status. If you see it, the error was not normalised; use `problemOf(error)`. See
[Normalise a problem](flows/normalise-problem.md#title).

## The title says "Not Found" or "Bad Gateway"

The body had no title, so the package used the status text or the standard reason phrase. To show your own text
instead, pass `fallbackTitle`: `problemDetailsInterceptor({ fallbackTitle: 'Something went wrong' })`. To choose the
text where you show it (per status, or in a language picked at run time), check `titleSource`: it is `server` only when
the body had a title.

```ts
const text =
  problem.detail ?? (problem.titleSource === 'server' ? problem.title : undefined) ?? $localize`Something went wrong`;
```

## My server sends its error code in another property

Codes are read from `code` or `errorCode`. Pass your own list: `problemDetailsInterceptor({ codeKeys: ['reason'] })`.
Without a code in the body, the code comes from the status (`Validation`, `NotFound`, `Conflict`, ...).

## Field errors do not appear on the form

- Check the server's field names reach the form: `Lines[1].Quantity`, `/lines/1/quantity` and `lines.1.quantity` all
  match `form.controls.lines.at(1).controls.quantity`, case ignored. See
  [Put field errors on a form](flows/apply-to-form.md#path-matching).
- The error is under the key `server`: read `control.errors?.['server']` in the template.
- Messages for fields with no matching control are returned by `applyProblemToForm`; show them above the form.

## The server error stays after the user fixes the field

It clears the next time the user edits that control, when Angular re-runs its validators.

## Offline, or the server is unreachable

That becomes a problem with status 0 and code `Network`, not an exception, so the same error handling covers it.

## Does it work with zoneless apps and standalone components?

Yes. The APIs are functions, with no modules or zone-dependent code, and the forms entry point is only loaded if you
import it.

---

<!-- nav -->

- Previous: [API reference](reference.md)
- [Documentation home](README.md)
