import { HttpErrorResponse } from '@angular/common/http';

/**
 * An RFC 9457 problem details object as it arrives over the wire. Every member is optional: servers leave some out, and
 * any other member is an extension.
 */
export interface ProblemDetails {
  /** A URI reference that identifies the problem type. `about:blank` when absent. */
  readonly type?: string;
  /** A short, human-readable summary of the problem type. */
  readonly title?: string;
  /** The HTTP status code the server generated for this occurrence. */
  readonly status?: number;
  /** A human-readable explanation specific to this occurrence. */
  readonly detail?: string;
  /** A URI reference that identifies this occurrence. */
  readonly instance?: string;
  /** Extension members. */
  readonly [extension: string]: unknown;
}

/**
 * Every HTTP failure in one normalised shape, so no feature parses an error response itself. A request that never got
 * a response (offline, CORS, a dropped connection) has status 0 and the `Network` code.
 */
export interface ApiProblem {
  /** The HTTP status; 0 when no response arrived. */
  readonly status: number;
  /** The RFC 9457 `type` URI, `about:blank` when the server sent none. */
  readonly type: string;
  /**
   * A short, stable code to branch on: the body's `code` (see {@link ProblemOptions.codeKeys}), or else the code its
   * status implies (`Validation`, `Unauthorized`, `Forbidden`, `NotFound`, `Conflict`, `Unexpected`), or `Network`.
   */
  readonly code: string;
  /** The summary to show. Never empty. */
  readonly title: string;
  /** The occurrence-specific explanation, when the server sent one. */
  readonly detail?: string;
  /** The RFC 9457 `instance`, when the server sent one. */
  readonly instance?: string;
  /**
   * Validation messages by field, as the server names the field. Look a field up with {@link fieldErrorsFor}, which
   * ignores case and JSON path or pointer prefixes.
   */
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  /** The id the server logged this request under: quote it when reporting the failure. */
  readonly correlationId?: string;
  /** Every member of the body that is not one of the RFC 9457 members above. */
  readonly extensions: Readonly<Record<string, unknown>>;
}

/** What a failed call errors with once the interceptor ran: the normalised problem, and the raw response. */
export class ApiError extends Error {
  constructor(
    /** The normalised problem. */
    readonly problem: ApiProblem,
    /** The raw response, for anything unusual. */
    readonly response?: HttpErrorResponse,
  ) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiError';
  }
}

/** How a response is read into an {@link ApiProblem}. Every member has a default. */
export interface ProblemOptions {
  /**
   * Response headers that may carry the correlation id, tried in order after the body.
   * Default `['X-Correlation-ID', 'X-Request-ID']`.
   */
  readonly correlationIdHeaders?: readonly string[];
  /**
   * Body members that may carry the correlation id, tried in order. Default `['correlationId', 'traceId', 'requestId']`
   * (ASP.NET Core adds `traceId` to every problem it writes).
   */
  readonly correlationIdKeys?: readonly string[];
  /** Body members that may carry the error code, tried in order. Default `['code', 'errorCode']`. */
  readonly codeKeys?: readonly string[];
  /** The code for a problem that arrived without one. Default: see {@link codeForStatus}. */
  readonly codeForStatus?: (status: number) => string;
  /** What to show when no response arrived. Override it to translate the text. */
  readonly networkProblem?: { readonly title: string; readonly detail?: string };
}

/** The code a status implies, for a problem that arrived without one. */
export function codeForStatus(status: number): string {
  switch (status) {
    case 400:
    case 422:
      return 'Validation';
    case 401:
      return 'Unauthorized';
    case 403:
      return 'Forbidden';
    case 404:
      return 'NotFound';
    case 409:
      return 'Conflict';
    case 429:
      return 'TooManyRequests';
    default:
      return 'Unexpected';
  }
}

const DEFAULT_NETWORK_PROBLEM = {
  title: 'The server could not be reached',
  detail: 'Check the connection and try again.',
} as const;

const STANDARD_MEMBERS = new Set(['type', 'title', 'status', 'detail', 'instance']);

/** Whether a value looks like a problem details body: an object with at least one RFC 9457 member or a code. */
export function isProblemDetails(value: unknown): value is ProblemDetails {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    ('title' in value || 'type' in value || 'detail' in value || 'code' in value)
  );
}

/** Normalises any HTTP failure into an {@link ApiProblem}. */
export function toApiProblem(response: HttpErrorResponse, options: ProblemOptions = {}): ApiProblem {
  const headerId = headerCorrelationId(response, options);
  if (response.status === 0) {
    const network = options.networkProblem ?? DEFAULT_NETWORK_PROBLEM;
    return {
      status: 0,
      type: 'about:blank',
      code: 'Network',
      title: network.title,
      detail: network.detail,
      fieldErrors: {},
      correlationId: headerId,
      extensions: {},
    };
  }

  const body = isProblemDetails(response.error) ? response.error : undefined;
  const extensions: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body ?? {})) {
    if (!STANDARD_MEMBERS.has(key)) {
      extensions[key] = value;
    }
  }
  const statusCode = options.codeForStatus ?? codeForStatus;
  return {
    status: response.status,
    type: nonEmptyString(body?.type) ?? 'about:blank',
    // Never the `type` URI: a feature comparing codes would silently never match it.
    code: firstString(body, options.codeKeys ?? ['code', 'errorCode']) ?? statusCode(response.status),
    title: nonEmptyString(body?.title) ?? statusTitle(response),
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
 * The problem behind an error (an {@link ApiError}, or a raw `HttpErrorResponse` when the interceptor is not in use),
 * or undefined when it is not an HTTP failure. Handy for a resource's `error()` or a `catchError`.
 */
export function problemOf(error: unknown, options?: ProblemOptions): ApiProblem | undefined {
  if (error instanceof ApiError) {
    return error.problem;
  }
  return error instanceof HttpErrorResponse ? toApiProblem(error, options) : undefined;
}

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

/**
 * A field name in one comparable form: lower case, dot separated, with no JSON path or pointer prefix.
 * `$.Items[0].Name`, `#/items/0/name` and `items.0.name` all become `items.0.name`.
 */
export function normaliseFieldPath(field: string): string {
  return field
    .trim()
    .replace(/^\$\.?/, '')
    .replace(/^#/, '')
    .replace(/^\//, '')
    .replace(/\[(\w+)\]/g, '.$1')
    .replace(/\//g, '.')
    .replace(/^\./, '')
    .toLowerCase();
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
 * A title for a failure without one in its body. HTTP/2 has no status text, and Angular then fills in `OK` or
 * `Unknown Error`, neither of which may become the title of a failure.
 */
function statusTitle(response: HttpErrorResponse): string {
  // Deprecated because of exactly this HTTP/2 behaviour, which the check below handles.
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  const text = nonEmptyString(response.statusText);
  if (text && text !== 'OK' && text !== 'Unknown Error') {
    return text;
  }
  return REASON_PHRASES[response.status] ?? 'Request failed';
}

function headerCorrelationId(response: HttpErrorResponse, options: ProblemOptions): string | undefined {
  for (const header of options.correlationIdHeaders ?? ['X-Correlation-ID', 'X-Request-ID']) {
    const value = nonEmptyString(response.headers.get(header));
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
