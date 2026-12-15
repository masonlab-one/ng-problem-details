# Read a problem in a component

_Step 4 of 7 in the [reading order](../README.md#reading-order)._

## Example

A component that saves a customer and turns every failure into the right message. `problemOf` works with or without
the interceptor.

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { ApiProblem, fieldErrorsFor, problemOf } from '@masonlab/ng-problem-details';

@Component({
  selector: 'app-customer-save',
  template: `
    <input [value]="email()" (input)="email.set($any($event.target).value)" />
    @for (message of emailErrors(); track message) {
      <p class="field-error">{{ message }}</p>
    }
    @if (banner(); as text) {
      <p role="alert">{{ text }}</p>
    }
    <button (click)="save()">Save</button>
  `,
})
export class CustomerSaveComponent {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly email = signal('');
  readonly emailErrors = signal<readonly string[]>([]);
  readonly banner = signal<string | undefined>(undefined);

  save(): void {
    this.http.post('/api/customers', { email: this.email() }).subscribe({
      next: () => this.banner.set('Saved'),
      error: (error: unknown) => this.show(problemOf(error)),
    });
  }

  private show(problem: ApiProblem | undefined): void {
    if (!problem) {
      throw new Error('Not an HTTP failure'); // a bug, not a server answer
    }

    switch (problem.code) {
      case 'Network':
        this.banner.set(problem.title); // offline: offer a retry
        break;
      case 'Unauthorized':
        void this.router.navigate(['/sign-in']);
        break;
      case 'Validation':
        // Server paths like "Email", "$.email" or "/email" all match "email".
        this.emailErrors.set(fieldErrorsFor(problem, 'email'));
        break;
      case 'Customer.EmailTaken': // your API's own code, from the "code" or "errorCode" extension
        this.emailErrors.set(['That email already has an account.']);
        break;
      default:
        this.banner.set(
          `${problem.title}${problem.detail ? `: ${problem.detail}` : ''}` +
            (problem.correlationId ? ` (support reference ${problem.correlationId})` : ''),
        );
    }
  }
}
```

## Getting the problem

```mermaid
flowchart TD
    E([any error value]) --> A{"ApiError?"}
    A -->|yes| P1(["error.problem<br/>(from the interceptor)"])
    A -->|no| H{"HttpErrorResponse?"}
    H -->|yes| P2(["toApiProblem(error, options)<br/>(request the interceptor did not handle)"])
    H -->|no| U(["undefined"])
```

`problemOf(error)` works with `subscribe` error callbacks, `catchError`, `httpResource().error()` and `resource()`
errors alike, so a component does not need to know whether the interceptor ran.

```ts
readonly user = httpResource<User>(() => `/api/users/${this.id()}`);
readonly problem = computed(() => problemOf(this.user.error()));
```

## Branching

```mermaid
flowchart TD
    P([problem]) --> C{"problem.code"}
    C -->|Network| OFF["show offline banner, offer retry"]
    C -->|Unauthorized| LOGIN["send to sign-in"]
    C -->|Validation| FORM["apply to form; show the rest as a summary"]
    C -->|"your own, e.g. Email.Taken"| SPEC["feature-specific message"]
    C -->|anything else| GEN["show title and detail, with correlationId for support"]
```

Branch on `code`, never on `type`: `type` is a URI that servers often leave as `about:blank`.

## One field without a form

`fieldErrorsFor(problem, 'email')` returns every message for that field, whatever path style the server used:
`Email`, `$.email`, `#/email` and `/email` all match `email`. Useful for template-driven forms, signal forms or custom
inputs.

---

<!-- nav -->

- Previous: [Normalise a problem](normalise-problem.md)
- [Documentation home](../README.md)
- Next: [Put field errors on a form](apply-to-form.md)
