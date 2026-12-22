import type { ApiProblem } from './api-problem.js';
import { normaliseFieldPath } from './normalise-field-path.js';

/**
 * The validation messages for one field, or an empty list. Matching ignores case, a leading `$.`, `#/` or `/`, and
 * treats `items[0].name`, `items.0.name` and the pointer `/items/0/name` as the same field, so `email` finds the
 * ASP.NET Core key `Email` and the RFC 9457 pointer `#/email`.
 */
export function fieldErrorsFor(problem: ApiProblem | undefined, field: string): readonly string[] {
  if (!problem) {
    return [];
  }
  const wanted = normaliseFieldPath(field);
  const messages: string[] = [];
  for (const [name, list] of Object.entries(problem.fieldErrors)) {
    if (normaliseFieldPath(name) === wanted) {
      messages.push(...list);
    }
  }
  return messages;
}
