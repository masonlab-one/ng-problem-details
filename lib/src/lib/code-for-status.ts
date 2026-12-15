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
