/** A response body's text as JSON when it parses, or as the text itself: what {@link ProblemSource.body} expects. */
export function parseProblemBody(text: string): unknown {
  if (text.trim().length === 0) {
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
