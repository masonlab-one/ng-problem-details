import type { ApiProblem } from './api-problem.js';
import { codeForStatus } from './code-for-status.js';
import { isProblemDetails } from './is-problem-details.js';
import { networkProblem } from './network-problem.js';
import type { ProblemDetails } from './problem-details.js';
import type { ProblemOptions } from './problem-options.js';
import type { ProblemSource } from './problem-source.js';

const STANDARD_MEMBERS = new Set(['type', 'title', 'status', 'detail', 'instance']);

/**
 * Normalises any HTTP failure into an {@link ApiProblem}, whatever client made the call: pass its status, status text,
 * headers and parsed body. Status 0 is a network failure.
 */
export function problemFrom(source: ProblemSource, options: ProblemOptions = {}): ApiProblem {
  const headerId = headerCorrelationId(source, options);
  if (source.status === 0) {
    return networkProblem(options, headerId);
  }

  const body = isProblemDetails(source.body) ? source.body : undefined;
  const extensions: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (!STANDARD_MEMBERS.has(key)) {
      extensions[key] = value;
    }
  }
  const statusCode = options.codeForStatus ?? codeForStatus;
  const serverTitle = nonEmptyString(body?.title);
  const fallbackTitle = nonEmptyString(options.fallbackTitle);
  return {
    status: source.status,
    type: nonEmptyString(body?.type) ?? 'about:blank',
    // Never the `type` URI: a feature comparing codes would silently never match it.
    code: firstString(body, options.codeKeys ?? ['code', 'errorCode']) ?? statusCode(source.status),
    title: serverTitle ?? fallbackTitle ?? statusTitle(source),
    titleSource: serverTitle ? 'server' : fallbackTitle ? 'fallback' : 'status',
    detail: nonEmptyString(body?.detail),
    instance: nonEmptyString(body?.instance),
    fieldErrors: readFieldErrors(body),
    // The body's id is the one the server logged; a header is the fallback for responses built elsewhere (a gateway).
    correlationId:
      firstString(body, options.correlationIdKeys ?? ['correlationId', 'traceId', 'requestId']) ?? headerId,
    extensions,
  };
}

/**
 * Field errors from the three shapes servers use:
 * - ASP.NET Core: `errors: { "Email": ["..."] }`
 * - RFC 9457's example: `errors: [{ "detail": "...", "pointer": "#/age" }]`
 * - RFC 7807's example: `"invalid-params": [{ "name": "age", "reason": "..." }]`
 * Messages without a field (an `errors` entry with no pointer) are kept under the empty key.
 */
function readFieldErrors(body: ProblemDetails | undefined): Record<string, readonly string[]> {
  const result: Record<string, string[]> = {};
  const add = (field: string, message: unknown): void => {
    if (typeof message === 'string' && message.length > 0) {
      (result[field] ??= []).push(message);
    }
  };
  if (!body) {
    return result;
  }
  const errors = body['errors'];
  if (Array.isArray(errors)) {
    for (const entry of errors) {
      if (typeof entry === 'string') {
        add('', entry);
      } else if (isRecord(entry)) {
        const field = entry['pointer'] ?? entry['field'] ?? entry['name'];
        add(typeof field === 'string' ? field : '', entry['detail'] ?? entry['message'] ?? entry['reason']);
      }
    }
  } else if (isRecord(errors)) {
    for (const [field, messages] of Object.entries(errors)) {
      if (Array.isArray(messages)) {
        for (const message of messages) {
          add(field, message);
        }
      } else {
        add(field, messages);
      }
    }
  }
  const invalidParams = body['invalid-params'];
  if (Array.isArray(invalidParams)) {
    for (const entry of invalidParams) {
      if (isRecord(entry) && typeof entry['name'] === 'string') {
        add(entry['name'], entry['reason']);
      }
    }
  }
  return result;
}

const REASON_PHRASES: Readonly<Record<number, string>> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Content',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

/**
 * A title for a failure without one in its body. HTTP/2 has no status text, and clients then fill in `OK` (Angular,
 * `fetch` in some runtimes) or `Unknown Error`, neither of which may become the title of a failure.
 */
function statusTitle(source: ProblemSource): string {
  const text = nonEmptyString(source.statusText);
  if (text && text !== 'OK' && text !== 'Unknown Error') {
    return text;
  }
  return REASON_PHRASES[source.status] ?? 'Request failed';
}

function headerCorrelationId(source: ProblemSource, options: ProblemOptions): string | undefined {
  for (const header of options.correlationIdHeaders ?? ['X-Correlation-ID', 'X-Request-ID']) {
    const value = nonEmptyString(source.headers?.get(header));
    if (value) {
      return value;
    }
  }
  return undefined;
}

function firstString(body: ProblemDetails | undefined, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = body?.[key];
    if (typeof value === 'number') {
      return String(value);
    }
    const text = nonEmptyString(value);
    if (text) {
      return text;
    }
  }
  return undefined;
}

function nonEmptyString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value : undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
