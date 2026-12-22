import type { ApiProblem } from './api-problem.js';
import { parseProblemBody } from './parse-problem-body.js';
import { problemFrom } from './problem-from.js';
import type { ProblemOptions } from './problem-options.js';

/**
 * The problem in a failed `fetch` response. Reads the body (JSON, `application/problem+json` or text) once, so pass a
 * response whose body is unread, or a `response.clone()`.
 */
export async function readProblem(response: Response, options: ProblemOptions = {}): Promise<ApiProblem> {
  let text = '';
  try {
    text = await response.text();
  } catch {
    // A body that cannot be read still leaves the status and headers.
  }
  return problemFrom(
    {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      body: parseProblemBody(text),
    },
    options,
  );
}
