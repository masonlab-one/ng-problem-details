# Getting started

_Step 1 of 8 in the [reading order](README.md#reading-order)._

Start here. This page takes an Angular app from install to server validation messages shown on a form, and links each
step to the page that explains it in depth. Read it top to bottom once; then use the flow pages as reference.

## Requirements

- Angular 20, 21 or 22, with `provideHttpClient` and RxJS 7.4 or later.
- `@angular/forms` only if you use the forms entry point.

## The journey

```mermaid
flowchart LR
    S1["1. Install"] --> S2["2. Add the interceptor"]
    S2 --> S3["3. A call fails"]
    S3 --> S4["4. Read the problem"]
    S4 --> S5["5. Put field errors on the form"]
    S5 --> S6["6. Show the rest"]
```

## 1. Install

```bash
npm install @masonlab/ng-problem-details
```

## 2. Add the interceptor, first in the list

```ts
provideHttpClient(withInterceptors([problemDetailsInterceptor({ handles: (r) => r.url.startsWith('/api/') })]));
```

Why first, and how blobs and text bodies are read: [Intercept a failed request](flows/intercept-failure.md).

## 3. A call fails

The server answers 400 with problem details, or the user is offline. Either way the call now errors with an
`ApiError`. How the body becomes one `ApiProblem` (title, code, field errors, correlation id):
[Normalise a problem](flows/normalise-problem.md).

## 4. Read the problem and branch on its code

```ts
const problem = problemOf(error);
if (problem?.code === 'Network') {
  /* offline banner */
}
```

Details: [Read a problem in a component](flows/read-problem.md).

## 5. Put field errors on the form

```ts
import { applyProblemToForm } from '@masonlab/ng-problem-details/forms';

this.summary.set(applyProblemToForm(this.form, problemOf(error)));
```

```html
@for (message of form.controls.email.errors?.['server']; track message) {
<small class="error">{{ message }}</small>
}
```

How field paths are matched to controls: [Put field errors on a form](flows/apply-to-form.md).

## 6. Show what fits no field

`applyProblemToForm` returns the messages that matched no control. Show them above the form, with
`problem.correlationId` for support.

## Where to go next

- Every public type in one place: [API reference](reference.md).

---

<!-- nav -->

- [Documentation home](README.md)
- Next: [Intercept a failed request](flows/intercept-failure.md)
