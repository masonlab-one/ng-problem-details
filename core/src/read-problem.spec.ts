// @vitest-environment node
import { parseProblemBody } from './parse-problem-body.js';
import { problemOf } from './problem-of.js';
import { readProblem } from './read-problem.js';

describe('readProblem', () => {
  it('reads RFC 9457 field errors and the correlation header from a fetch response', async () => {
    const response = new Response(
      JSON.stringify({ title: 'Invalid', errors: [{ pointer: '#/items/0/name', detail: 'Name is required.' }] }),
      { status: 422, headers: { 'X-Correlation-ID': 'c-1' } },
    );

    const problem = await readProblem(response);

    expect(problem).toMatchObject({ status: 422, code: 'Validation', correlationId: 'c-1' });
    expect(problem.fieldErrors).toEqual({ '#/items/0/name': ['Name is required.'] });
  });

  it('parses JSON bodies and keeps other text', () => {
    expect(parseProblemBody('{"title":"x"}')).toEqual({ title: 'x' });
    expect(parseProblemBody('Bad gateway')).toBe('Bad gateway');
    expect(parseProblemBody('  ')).toBeUndefined();
  });

  it('finds no problem in errors that are not problem errors', () => {
    expect(problemOf(new Error('boom'))).toBeUndefined();
    expect(problemOf('text')).toBeUndefined();
  });
});
