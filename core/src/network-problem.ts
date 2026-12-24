import type { ApiProblem } from './api-problem.js';
import type { ProblemOptions } from './problem-options.js';

const DEFAULT_NETWORK_PROBLEM = {
  title: 'The server could not be reached',
  detail: 'Check the connection and try again.',
} as const;

/**
 * The problem for a request that never got a response (offline, CORS, DNS, a dropped connection): status 0, code
 * `Network`, and the title and detail of {@link ProblemOptions.networkProblem}.
 */
export function networkProblem(options: ProblemOptions = {}, correlationId?: string): ApiProblem {
  const network = options.networkProblem ?? DEFAULT_NETWORK_PROBLEM;
  return {
    status: 0,
    type: 'about:blank',
    code: 'Network',
    title: network.title,
    titleSource: 'network',
    detail: network.detail,
    fieldErrors: {},
    correlationId,
    extensions: {},
  };
}
