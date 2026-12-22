# Put field errors on a form

_Step 5 of 8 in the [reading order](../README.md#reading-order)._

`applyProblemToForm(form, problem, options)` (from `@masonlab/ng-problem-details/forms`) puts each server message on
the matching control and returns the messages that match no control, for a summary.

## Example

A reactive form that shows each server message on its control, nested groups and arrays included, and the rest in a
summary.

```ts
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { problemOf } from '@masonlab/ng-problem-details';
import { applyProblemToForm } from '@masonlab/ng-problem-details/forms';

@Component({
  selector: 'app-order-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <input formControlName="email" />
      @for (message of form.controls.email.errors?.['server']; track message) {
        <p class="field-error">{{ message }}</p>
      }
      <div formGroupName="address">
        <input formControlName="city" />
        @for (message of form.controls.address.controls.city.errors?.['server']; track message) {
          <p class="field-error">{{ message }}</p>
        }
      </div>
      <div formArrayName="lines">
        @for (line of lines.controls; track $index) {
          <input [formControlName]="$index" />
        }
      </div>
      @for (message of summary(); track message) {
        <p role="alert">{{ message }}</p>
      }
      <button type="submit">Place order</button>
    </form>
  `,
})
export class OrderFormComponent {
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.nonNullable.group({
    email: ['', Validators.required],
    address: this.fb.nonNullable.group({ city: [''] }),
    lines: this.fb.nonNullable.array([this.fb.nonNullable.control('')]),
  });
  readonly summary = signal<readonly string[]>([]);

  get lines(): FormArray {
    return this.form.controls.lines;
  }

  submit(): void {
    this.summary.set([]);
    this.http.post('/api/orders', this.form.getRawValue()).subscribe({
      error: (error: unknown) => {
        // "Email" -> email, "Address.City" -> address.city, "Lines[0]" -> lines.0
        const unmatched = applyProblemToForm(this.form, problemOf(error), { errorKey: 'server', markAsTouched: true });
        this.summary.set(unmatched);
      },
    });
  }
}
```

The `server` error is removed the next time the user changes that control, so a stale message never blocks a resubmit.

## Flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Component
    participant A as applyProblemToForm
    participant N as normaliseFieldPath
    participant F as Form controls

    C->>A: applyProblemToForm(form, problem, { errorKey: 'server', markAsTouched: true })
    alt problem undefined
        A-->>C: []
    end
    loop each field in problem.fieldErrors
        alt field is '' (general message)
            A->>A: add messages to unmatched
        else
            A->>N: normalise the path
            A->>F: walk the path: groups by name (any case), arrays by index
            alt control found
                A->>F: setErrors({ ...existing, server: [...existing server, ...messages] })
                opt markAsTouched
                    A->>F: markAsTouched()
                end
            else not found
                A->>A: add messages to unmatched
            end
        end
    end
    A-->>C: unmatched messages
```

## Path matching

`normaliseFieldPath` brings every style to one form:

| Server field          | Normalised         | Finds                                         |
| --------------------- | ------------------ | --------------------------------------------- |
| `Lines[1].Quantity`   | `lines.1.quantity` | `form.controls.lines.at(1).controls.quantity` |
| `#/lines/1/quantity`  | `lines.1.quantity` | same                                          |
| `/lines/1/quantity`   | `lines.1.quantity` | same                                          |
| `$.lines[1].quantity` | `lines.1.quantity` | same                                          |
| `Email`               | `email`            | `form.controls.email`                         |

Then the path is walked segment by segment: in a `FormGroup` the control name is matched ignoring case; in a
`FormArray` the segment must be a number. Anything else stops the walk and the messages go to the summary.

## The error on the control

- The error key is `server` by default (`errorKey` to change it). Its value is the list of messages.
- Existing errors on the control are kept; server messages are added to any already under the same key.
- Controls are marked as touched by default, so templates that show errors only after touch display them.
- The next time the user edits the control, Angular re-runs its validators and the server error is cleared.

```html
@for (message of form.controls.email.errors?.['server']; track message) {
<small class="error">{{ message }}</small>
}
```

---

<!-- nav -->

- Previous: [Read a problem in a component](read-problem.md)
- [Documentation home](../README.md)
- Next: [Use it without Angular](any-client.md)
