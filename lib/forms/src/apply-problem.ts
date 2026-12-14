import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { ApiProblem, normaliseFieldPath } from '@masonlab/ng-problem-details';

/** Options for {@link applyProblemToForm}. */
export interface ApplyProblemOptions {
  /** The key the messages are set under in each control's `errors`. Default `server`. */
  readonly errorKey?: string;
  /** Mark each control that got an error as touched, so templates that wait for `touched` show it. Default true. */
  readonly markAsTouched?: boolean;
}

/**
 * Puts a problem's field errors on the matching controls of a reactive form, as `{ server: ['message', ...] }`.
 * Field names match the way `fieldErrorsFor` does: ignoring case, and treating `items[0].name`, `items.0.name`
 * and the pointer `#/items/0/name` as the same path through groups and arrays.
 *
 * The error clears itself: Angular recomputes a control's errors from its validators on the next value change.
 *
 * @returns the messages that matched no control (including those without a field), to show in a form-level summary.
 */
export function applyProblemToForm(
  form: AbstractControl,
  problem: ApiProblem | undefined,
  options: ApplyProblemOptions = {},
): readonly string[] {
  const { errorKey = 'server', markAsTouched = true } = options;
  const unmatched: string[] = [];
  if (!problem) {
    return unmatched;
  }
  for (const [field, messages] of Object.entries(problem.fieldErrors)) {
    const control = field ? findControl(form, normaliseFieldPath(field)) : undefined;
    if (!control) {
      unmatched.push(...messages);
      continue;
    }
    const existing = control.errors?.[errorKey] as readonly string[] | undefined;
    control.setErrors({ ...control.errors, [errorKey]: [...(existing ?? []), ...messages] });
    if (markAsTouched) {
      control.markAsTouched();
    }
  }
  return unmatched;
}

/** The control at a normalised path, matching group keys case-insensitively. */
function findControl(root: AbstractControl, path: string): AbstractControl | undefined {
  let control: AbstractControl | undefined = root;
  for (const segment of path.split('.')) {
    if (control instanceof FormArray) {
      control = /^\d+$/.test(segment) ? control.at(Number(segment)) : undefined;
    } else if (control instanceof FormGroup) {
      const group: FormGroup = control;
      const key = Object.keys(group.controls).find((name) => name.toLowerCase() === segment);
      control = key === undefined ? undefined : group.controls[key];
    } else {
      return undefined;
    }
    if (!control) {
      return undefined;
    }
  }
  return control;
}
