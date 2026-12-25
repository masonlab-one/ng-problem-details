// @vitest-environment node
import { problemFrom } from './problem-from.js';

const headers = (values: Record<string, string>) => ({
  get: (name: string) => values[name.toLowerCase()] ?? null,
});

describe('problemFrom', () => {
  it('reads an ASP.NET Core validation problem', () => {
    const problem = problemFrom({
      status: 400,
      body: {
        type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
        title: 'One or more validation errors occurred.',
        status: 400,
        errors: { Email: ['Email is required.'] },
        traceId: '00-abc-01',
        tenant: 'acme',
      },
    });

    expect(problem).toEqual({
      status: 400,
      type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
      code: 'Validation',
      title: 'One or more validation errors occurred.',
      titleSource: 'server',
      detail: undefined,
      instance: undefined,
      fieldErrors: { Email: ['Email is required.'] },
      correlationId: '00-abc-01',
      extensions: { errors: { Email: ['Email is required.'] }, traceId: '00-abc-01', tenant: 'acme' },
    });
  });

  it('falls back to the reason phrase, never to an HTTP/2 stand-in', () => {
    expect(problemFrom({ status: 404, statusText: 'OK', body: '<html>' }).title).toBe('Not Found');
    expect(problemFrom({ status: 503, statusText: '' }).title).toBe('Service Unavailable');
    expect(problemFrom({ status: 599 }).title).toBe('Request failed');
    expect(problemFrom({ status: 404 }, { fallbackTitle: 'Something went wrong' }).title).toBe('Something went wrong');
  });

  it('says where the title came from, so the app can show its own text', () => {
    const fallbackTitle = 'Something went wrong';

    expect(problemFrom({ status: 400, body: { title: 'Email is taken' } }, { fallbackTitle }).titleSource).toBe(
      'server',
    );
    expect(problemFrom({ status: 503, body: '<html>' }, { fallbackTitle }).titleSource).toBe('fallback');
    const status = problemFrom({ status: 503, statusText: 'Service Unavailable', body: '<html>' });
    expect([status.title, status.titleSource]).toEqual(['Service Unavailable', 'status']);
    expect(problemFrom({ status: 0 }).titleSource).toBe('network');
  });

  it('takes the correlation id from a header when the body has none', () => {
    const problem = problemFrom({ status: 500, headers: headers({ 'x-request-id': 'req-7' }) });

    expect(problem.correlationId).toBe('req-7');
    expect(problem.code).toBe('Unexpected');
  });

  it('turns status 0 into the network problem', () => {
    const problem = problemFrom({ status: 0 }, { networkProblem: { title: 'Offline' } });

    expect(problem).toMatchObject({ status: 0, code: 'Network', title: 'Offline' });
  });
});
