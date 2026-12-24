import { HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { ApiError, ApiProblem, fieldErrorsFor, normaliseFieldPath, problemOf, toApiProblem } from '../public-api';

function failure(
  status: number,
  error: unknown,
  headers: Record<string, string> = {},
  statusText = '',
): HttpErrorResponse {
  return new HttpErrorResponse({ status, error, statusText, headers: new HttpHeaders(headers), url: '/api/things' });
}

describe('toApiProblem', () => {
  it('reads every RFC 9457 member and keeps the rest as extensions', () => {
    const problem = toApiProblem(
      failure(409, {
        type: 'https://example.com/probs/out-of-credit',
        title: 'You do not have enough credit.',
        status: 409,
        detail: 'Your current balance is 30, but that costs 50.',
        instance: '/account/12345/msgs/abc',
        balance: 30,
        accounts: ['/account/12345'],
      }),
    );

    expect(problem).toEqual<ApiProblem>({
      status: 409,
      type: 'https://example.com/probs/out-of-credit',
      code: 'Conflict',
      title: 'You do not have enough credit.',
      titleSource: 'server',
      detail: 'Your current balance is 30, but that costs 50.',
      instance: '/account/12345/msgs/abc',
      fieldErrors: {},
      correlationId: undefined,
      extensions: { balance: 30, accounts: ['/account/12345'] },
    });
  });

  it('uses the body code, never the type URI', () => {
    const problem = toApiProblem(
      failure(400, { type: 'https://example.com/probs/x', title: 'Bad', code: 'Email.Taken' }),
    );
    expect(problem.code).toBe('Email.Taken');
  });

  it('reads a numeric code as text and honours custom code keys', () => {
    expect(toApiProblem(failure(400, { title: 'Bad', errorCode: 4001 })).code).toBe('4001');
    expect(toApiProblem(failure(400, { title: 'Bad', reason: 'Quota' }), { codeKeys: ['reason'] }).code).toBe('Quota');
  });

  it.each([
    [400, 'Validation'],
    [422, 'Validation'],
    [401, 'Unauthorized'],
    [403, 'Forbidden'],
    [404, 'NotFound'],
    [409, 'Conflict'],
    [429, 'TooManyRequests'],
    [500, 'Unexpected'],
    [503, 'Unexpected'],
  ])('gives status %i without a code the code %s', (status, code) => {
    expect(toApiProblem(failure(status, { title: 'x' })).code).toBe(code);
  });

  it('lets the app map statuses to its own codes', () => {
    const problem = toApiProblem(failure(503, null), { codeForStatus: (status) => `Http${String(status)}` });
    expect(problem.code).toBe('Http503');
  });

  it('turns a request that never got a response into the Network problem', () => {
    const problem = toApiProblem(failure(0, new ProgressEvent('error')));
    expect(problem).toMatchObject({ status: 0, code: 'Network', title: 'The server could not be reached' });
    expect(problem.detail).toBe('Check the connection and try again.');
  });

  it('lets the app translate the Network problem', () => {
    const problem = toApiProblem(failure(0, null), { networkProblem: { title: 'سرور سے رابطہ نہیں ہو سکا' } });
    expect(problem.title).toBe('سرور سے رابطہ نہیں ہو سکا');
    expect(problem.detail).toBeUndefined();
  });

  it('falls back to the status text, then a fixed title, never an empty one', () => {
    expect(toApiProblem(failure(502, '<html>Bad gateway</html>', {}, 'Bad Gateway')).title).toBe('Bad Gateway');
    // HTTP/2 has no status text; Angular then fills in 'OK' or 'Unknown Error'.
    expect(toApiProblem(failure(502, null, {}, '')).title).toBe('Bad Gateway');
    expect(toApiProblem(failure(500, null, {}, 'OK')).title).toBe('Internal Server Error');
    expect(toApiProblem(failure(599, null, {}, 'Unknown Error')).title).toBe('Request failed');
    expect(toApiProblem(failure(500, { title: '  ' }, {}, 'Internal Server Error')).title).toBe(
      'Internal Server Error',
    );
  });

  it('uses fallbackTitle for a problem without a title, never over the body title', () => {
    const options = { fallbackTitle: 'Something went wrong' };
    expect(toApiProblem(failure(502, '<html>Bad gateway</html>', {}, 'Bad Gateway'), options).title).toBe(
      'Something went wrong',
    );
    expect(toApiProblem(failure(404, { title: '  ', code: 'NotFound' }), options).title).toBe('Something went wrong');
    expect(toApiProblem(failure(400, { title: 'Email is taken' }), options).title).toBe('Email is taken');
    expect(toApiProblem(failure(500, null, {}, 'OK'), { fallbackTitle: ' ' }).title).toBe('Internal Server Error');
    expect(toApiProblem(failure(0, null), options).title).toBe('The server could not be reached');
  });

  it('ignores a body that is not a problem', () => {
    const problem = toApiProblem(failure(500, ['not', 'a', 'problem'], {}, 'Internal Server Error'));
    expect(problem).toMatchObject({ code: 'Unexpected', title: 'Internal Server Error', extensions: {} });
  });

  describe('correlation id', () => {
    it('prefers the body over the header', () => {
      const problem = toApiProblem(
        failure(500, { title: 'x', correlationId: 'body-id' }, { 'X-Correlation-ID': 'header-id' }),
      );
      expect(problem.correlationId).toBe('body-id');
    });

    it('reads the traceId ASP.NET Core adds', () => {
      const problem = toApiProblem(failure(500, { title: 'x', traceId: '00-abc-def-01' }));
      expect(problem.correlationId).toBe('00-abc-def-01');
    });

    it('falls back to a header, also for a network failure', () => {
      expect(toApiProblem(failure(502, null, { 'X-Request-ID': 'req-1' })).correlationId).toBe('req-1');
      expect(toApiProblem(failure(0, null, { 'X-Correlation-ID': 'c-1' })).correlationId).toBe('c-1');
    });

    it('honours custom header and body names', () => {
      const options = { correlationIdHeaders: ['Request-Id'], correlationIdKeys: ['ref'] };
      expect(toApiProblem(failure(500, { title: 'x', ref: 'r-9' }), options).correlationId).toBe('r-9');
      expect(toApiProblem(failure(500, { title: 'x' }, { 'Request-Id': 'h-9' }), options).correlationId).toBe('h-9');
    });
  });

  describe('field errors', () => {
    it('reads the ASP.NET Core dictionary', () => {
      const problem = toApiProblem(
        failure(400, {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: { Email: ['Email is required.'], 'Lines[0].Quantity': ['Must be positive.', 'Must be whole.'] },
          traceId: '00-1-2-01',
        }),
      );
      expect(problem.code).toBe('Validation');
      expect(problem.fieldErrors).toEqual({
        Email: ['Email is required.'],
        'Lines[0].Quantity': ['Must be positive.', 'Must be whole.'],
      });
      expect(problem.correlationId).toBe('00-1-2-01');
    });

    it('reads the RFC 9457 errors array with JSON pointers, keeping messages without a pointer', () => {
      const problem = toApiProblem(
        failure(422, {
          title: 'Your request is not valid.',
          errors: [
            { detail: 'must be a positive integer', pointer: '#/age' },
            { detail: "must be 'green', 'red' or 'blue'", pointer: '#/profile/color' },
            { detail: 'Something about the whole request' },
          ],
        }),
      );
      expect(problem.fieldErrors).toEqual({
        '#/age': ['must be a positive integer'],
        '#/profile/color': ["must be 'green', 'red' or 'blue'"],
        '': ['Something about the whole request'],
      });
    });

    it('reads RFC 7807 invalid-params', () => {
      const problem = toApiProblem(
        failure(400, {
          type: 'https://example.net/validation-error',
          title: "Your request parameters didn't validate.",
          'invalid-params': [
            { name: 'age', reason: 'must be a positive integer' },
            { name: 'color', reason: "must be 'green', 'red' or 'blue'" },
          ],
        }),
      );
      expect(problem.fieldErrors).toEqual({
        age: ['must be a positive integer'],
        color: ["must be 'green', 'red' or 'blue'"],
      });
    });

    it('accepts a single message instead of a list and drops what is not text', () => {
      const problem = toApiProblem(
        failure(400, { title: 'x', errors: { name: 'Required', age: [42, '', 'Too young'] } }),
      );
      expect(problem.fieldErrors).toEqual({ name: ['Required'], age: ['Too young'] });
    });
  });
});

describe('fieldErrorsFor', () => {
  const problem = toApiProblem(
    failure(400, {
      title: 'x',
      errors: {
        Email: ['Email is required.'],
        '$.lines[0].quantity': ['Must be positive.'],
        'Address.City': ['Unknown city.'],
      },
    }),
  );

  it('matches regardless of case', () => {
    expect(fieldErrorsFor(problem, 'email')).toEqual(['Email is required.']);
    expect(fieldErrorsFor(problem, 'address.city')).toEqual(['Unknown city.']);
  });

  it('matches indexer, dotted and pointer paths alike', () => {
    expect(fieldErrorsFor(problem, 'lines[0].quantity')).toEqual(['Must be positive.']);
    expect(fieldErrorsFor(problem, 'lines.0.quantity')).toEqual(['Must be positive.']);
    expect(fieldErrorsFor(problem, '#/lines/0/quantity')).toEqual(['Must be positive.']);
  });

  it('gives an empty list for an unknown field or no problem', () => {
    expect(fieldErrorsFor(problem, 'phone')).toEqual([]);
    expect(fieldErrorsFor(undefined, 'email')).toEqual([]);
  });

  it('merges keys that name the same field', () => {
    const merged = toApiProblem(failure(400, { title: 'x', errors: { Email: ['a'], email: ['b'] } }));
    expect(fieldErrorsFor(merged, 'EMAIL')).toEqual(['a', 'b']);
  });
});

describe('normaliseFieldPath', () => {
  it.each([
    ['Email', 'email'],
    ['$.Email', 'email'],
    ['$', ''],
    ['#/profile/color', 'profile.color'],
    ['/items/0/name', 'items.0.name'],
    ['Items[0].Name', 'items.0.name'],
    ['$.items[12].tags[0]', 'items.12.tags.0'],
  ])('%s -> %s', (input, expected) => {
    expect(normaliseFieldPath(input)).toBe(expected);
  });
});

describe('problemOf', () => {
  it('unwraps an ApiError', () => {
    const problem = toApiProblem(failure(404, { title: 'Gone' }));
    expect(problemOf(new ApiError(problem))).toBe(problem);
  });

  it('normalises a raw HttpErrorResponse', () => {
    expect(problemOf(failure(403, { title: 'No' }))?.code).toBe('Forbidden');
  });

  it('ignores anything else', () => {
    expect(problemOf(new Error('boom'))).toBeUndefined();
    expect(problemOf('boom')).toBeUndefined();
    expect(problemOf(undefined)).toBeUndefined();
  });
});

describe('ApiError', () => {
  it('is an Error whose message is the detail, else the title', () => {
    const withDetail = new ApiError(toApiProblem(failure(400, { title: 'Bad', detail: 'Name is missing' })));
    const withoutDetail = new ApiError(toApiProblem(failure(400, { title: 'Bad' })));
    expect(withDetail).toBeInstanceOf(Error);
    expect(withDetail.name).toBe('ApiError');
    expect(withDetail.message).toBe('Name is missing');
    expect(withoutDetail.message).toBe('Bad');
  });
});
