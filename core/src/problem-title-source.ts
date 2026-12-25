/**
 * Where {@link ApiProblem.title} came from, so an app can show its own text when the server sent no title:
 * - `server`: the body's `title`, written by the server for this failure.
 * - `fallback`: {@link ProblemOptions.fallbackTitle}, because the body had no title.
 * - `status`: the response's status text, or the standard phrase for its status ("Service Unavailable"), because
 *   neither the body nor the options had a title.
 * - `network`: {@link ProblemOptions.networkProblem}, because no response arrived.
 */
export type ProblemTitleSource = 'server' | 'fallback' | 'status' | 'network';
