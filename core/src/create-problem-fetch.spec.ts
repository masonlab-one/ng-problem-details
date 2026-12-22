// @vitest-environment node
import { createProblemFetch } from './create-problem-fetch.js';
import { ProblemError } from './problem-error.js';
import { problemOf } from './problem-of.js';

function respondWith(response: Response): typeof fetch {
  return () => Promise.resolve(response);
}

async function caught(call: Promise<unknown>): Promise<unknown> {
  try {
    await call;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the call to fail.');
}

describe('createProblemFetch', () => {
  it('returns successful responses untouched', async () => {
    const response = new Response('{"id":1}', { status: 200 });

    await expect(createProblemFetch({ fetch: respondWith(response) })('/api/users')).resolves.toBe(response);
  });

  it('throws the problem a failed response describes', async () => {
    const body = JSON.stringify({ title: 'Email taken', detail: 'ali@example.com is in use.', code: 'EmailTaken' });
    const api = createProblemFetch({
      fetch: respondWith(new Response(body, { status: 409, headers: { 'Content-Type': 'application/problem+json' } })),
    });

    const error = await caught(api('/api/users', { method: 'POST' }));

    expect(error).toBeInstanceOf(ProblemError);
    expect(error).toHaveProperty('message', 'ali@example.com is in use.');
    expect(problemOf(error)).toMatchObject({ status: 409, code: 'EmailTaken', title: 'Email taken' });
  });

  it('reads a plain-text or empty failure by its status', async () => {
    const text = await caught(
      createProblemFetch({ fetch: respondWith(new Response('Bad gateway', { status: 502 })) })('/x'),
    );
    const empty = await caught(createProblemFetch({ fetch: respondWith(new Response(null, { status: 401 })) })('/x'));

    expect(problemOf(text)).toMatchObject({ status: 502, code: 'Unexpected', title: 'Bad Gateway' });
    expect(problemOf(empty)).toMatchObject({ status: 401, code: 'Unauthorized', title: 'Unauthorized' });
  });

  it('turns a request that got no response into the network problem, keeping the cause', async () => {
    const failure = new TypeError('fetch failed');
    const api = createProblemFetch({ fetch: () => Promise.reject(failure), networkProblem: { title: 'Offline' } });

    const error = await caught(api('/x'));

    expect(problemOf(error)).toMatchObject({ status: 0, code: 'Network', title: 'Offline' });
    expect(error).toHaveProperty('cause', failure);
  });

  it('rethrows a cancelled request as it is', async () => {
    const abort = new DOMException('The operation was aborted.', 'AbortError');
    const api = createProblemFetch({ fetch: () => Promise.reject(abort) });

    await expect(api('/x')).rejects.toBe(abort);
  });

  it('uses the global fetch by default', async () => {
    const original = globalThis.fetch;
    globalThis.fetch = respondWith(new Response(null, { status: 404 }));
    try {
      expect(problemOf(await caught(createProblemFetch()('/x')))?.code).toBe('NotFound');
    } finally {
      globalThis.fetch = original;
    }
  });
});
