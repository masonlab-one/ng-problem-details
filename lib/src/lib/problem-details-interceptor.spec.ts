import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { problemDetailsInterceptor } from './problem-details-interceptor';
import { ProblemDetailsInterceptorOptions } from './problem-details-interceptor-options';
import { ApiError } from './api-error';

function setUp(options?: ProblemDetailsInterceptorOptions): { http: HttpClient; backend: HttpTestingController } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      // Angular 20 still defaults to Zone.js; 21 and later are zoneless by default.
      provideZonelessChangeDetection(),
      provideHttpClient(withInterceptors([problemDetailsInterceptor(options)])),
      provideHttpClientTesting(),
    ],
  });
  return { http: TestBed.inject(HttpClient), backend: TestBed.inject(HttpTestingController) };
}

async function errorOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the request to fail.');
}

const validation = {
  title: 'One or more validation errors occurred.',
  status: 400,
  errors: { Email: ['Email is required.'] },
};

describe('problemDetailsInterceptor', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
  });

  it('turns a JSON failure into an ApiError', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.post('/api/users', {})));
    backend.expectOne('/api/users').flush(validation, {
      status: 400,
      statusText: 'Bad Request',
      headers: { 'Content-Type': 'application/problem+json' },
    });

    const error = await result;
    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.problem).toMatchObject({
      status: 400,
      code: 'Validation',
      fieldErrors: { Email: ['Email is required.'] },
    });
    expect(apiError.response).toBeInstanceOf(HttpErrorResponse);
  });

  it('leaves a success alone', async () => {
    const { http, backend } = setUp();
    const result = firstValueFrom(http.get('/api/users/1'));
    backend.expectOne('/api/users/1').flush({ id: 1 });
    await expect(result).resolves.toEqual({ id: 1 });
  });

  it('reads the problem from a Blob body, as a failed download returns', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.get('/api/files/1', { responseType: 'blob' })));
    const body = new Blob([JSON.stringify({ title: 'File not found', detail: 'No file 1', code: 'File.Missing' })], {
      type: 'application/problem+json',
    });
    backend.expectOne('/api/files/1').flush(body, { status: 404, statusText: 'Not Found' });

    const { problem } = (await result) as ApiError;
    expect(problem).toMatchObject({ status: 404, code: 'File.Missing', title: 'File not found', detail: 'No file 1' });
  });

  it('reads the problem from an ArrayBuffer body', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.get('/api/files/2', { responseType: 'arraybuffer' })));
    const bytes = new TextEncoder().encode(JSON.stringify({ title: 'Too large' }));
    const body = new ArrayBuffer(bytes.length);
    new Uint8Array(body).set(bytes);
    backend.expectOne('/api/files/2').flush(body, { status: 413, statusText: 'Payload Too Large' });

    const { problem } = (await result) as ApiError;
    expect(problem).toMatchObject({ status: 413, title: 'Too large', code: 'Unexpected' });
  });

  it('reads the problem from a text body', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.get('/api/report', { responseType: 'text' })));
    backend
      .expectOne('/api/report')
      .flush(JSON.stringify({ title: 'Report not ready' }), { status: 409, statusText: 'Conflict' });

    const { problem } = (await result) as ApiError;
    expect(problem).toMatchObject({ code: 'Conflict', title: 'Report not ready' });
  });

  it('copes with a body that is not JSON', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.get('/api/files/3', { responseType: 'blob' })));
    backend
      .expectOne('/api/files/3')
      .flush(new Blob(['<html>Bad gateway</html>']), { status: 502, statusText: 'Bad Gateway' });

    const { problem } = (await result) as ApiError;
    expect(problem).toMatchObject({ status: 502, code: 'Unexpected', title: 'Bad Gateway' });
  });

  it('turns a network failure into the Network problem', async () => {
    const { http, backend } = setUp();
    const result = errorOf(firstValueFrom(http.get('/api/users')));
    backend.expectOne('/api/users').error(new ProgressEvent('error'), { status: 0 });

    const { problem } = (await result) as ApiError;
    expect(problem).toMatchObject({ status: 0, code: 'Network' });
  });

  it('passes options through to the problem', async () => {
    const { http, backend } = setUp({ networkProblem: { title: 'Offline' } });
    const result = errorOf(firstValueFrom(http.get('/api/users')));
    backend.expectOne('/api/users').error(new ProgressEvent('error'), { status: 0 });

    expect(((await result) as ApiError).problem.title).toBe('Offline');
  });

  it('leaves requests it does not handle untouched', async () => {
    const { http, backend } = setUp({ handles: (request) => request.url.startsWith('/api/') });
    const result = errorOf(firstValueFrom(http.get('https://maps.example.com/tiles/1')));
    backend.expectOne('https://maps.example.com/tiles/1').flush('nope', { status: 500, statusText: 'Server Error' });

    const error = await result;
    expect(error).toBeInstanceOf(HttpErrorResponse);
    expect(error).not.toBeInstanceOf(ApiError);
  });
});
