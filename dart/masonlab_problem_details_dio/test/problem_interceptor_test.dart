import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:masonlab_problem_details_dio/masonlab_problem_details_dio.dart';
import 'package:test/test.dart';

/// Answers every request with a fixed response, or fails it like a dropped connection.
final class _Adapter implements HttpClientAdapter {
  _Adapter(this.respond);

  final ResponseBody Function(RequestOptions options) respond;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async => respond(options);

  @override
  void close({bool force = false}) {}
}

ResponseBody _json(int status, Object body, {Map<String, List<String>> headers = const {}}) => ResponseBody.fromString(
  jsonEncode(body),
  status,
  headers: {
    Headers.contentTypeHeader: ['application/problem+json'],
    ...headers,
  },
);

Dio _dio(ResponseBody Function(RequestOptions options) respond, {ProblemOptions options = const ProblemOptions()}) =>
    Dio(BaseOptions(baseUrl: 'https://api.example.com'))
      ..httpClientAdapter = _Adapter(respond)
      ..interceptors.add(ProblemInterceptor(options: options));

Future<DioException> _failure(Future<Object?> call) async {
  try {
    await call;
  } on DioException catch (error) {
    return error;
  }
  fail('the call did not fail');
}

void main() {
  test('puts the problem a failed response describes on the exception', () async {
    final dio = _dio(
      (_) => _json(
        422,
        {
          'title': 'Your request is not valid.',
          'errors': [
            {'detail': 'must be a positive integer', 'pointer': '#/lines/0/quantity'},
          ],
          'traceId': '00-abc-01',
        },
      ),
    );
    final error = await _failure(dio.post<void>('/orders', data: {'lines': <Object>[]}));
    expect(error.error, isA<ProblemException>());
    expect(error.type, DioExceptionType.badResponse);
    expect(error.problem.code, 'Validation');
    expect(error.problem.errorsFor('lines[0].quantity'), ['must be a positive integer']);
    expect(error.problem.correlationId, '00-abc-01');
  });

  test('reads text, bytes and streamed bodies alike', () async {
    for (final type in [ResponseType.json, ResponseType.plain, ResponseType.bytes, ResponseType.stream]) {
      final dio = _dio((_) => _json(409, {'title': 'Already paid', 'code': 'Invoice.Paid'}));
      final error = await _failure(dio.get<Object?>('/invoices/1', options: Options(responseType: type)));
      expect(error.problem.code, 'Invoice.Paid', reason: '$type');
      expect(error.problem.title, 'Already paid', reason: '$type');
    }
  });

  test('takes the correlation id from a header, ignoring its case', () async {
    final dio = _dio(
      (_) => _json(
        500,
        {'title': 'Boom'},
        headers: {
          'X-Correlation-ID': ['c-9'],
        },
      ),
    );
    final error = await _failure(dio.get<void>('/'));
    expect(error.problem.correlationId, 'c-9');
  });

  test('turns a call that got no response into the Network problem, keeping the cause', () async {
    final cause = StateError('connection refused');
    final dio = _dio(
      (options) => throw DioException.connectionError(requestOptions: options, reason: 'refused', error: cause),
    );
    final error = await _failure(dio.get<void>('/'));
    expect(error.problem.code, 'Network');
    expect((error.error! as ProblemException).cause, same(cause));
  });

  test('passes a cancelled call on unchanged', () async {
    final token = CancelToken()..cancel('left the page');
    final dio = _dio((_) => _json(200, {}));
    final error = await _failure(dio.get<void>('/', cancelToken: token));
    expect(error.type, DioExceptionType.cancel);
    expect(error.error, isNot(isA<ProblemException>()));
  });

  test('uses the options', () async {
    final dio = _dio(
      (_) => ResponseBody.fromString('', 503),
      options: const ProblemOptions(fallbackTitle: 'Something went wrong'),
    );
    final error = await _failure(dio.get<void>('/'));
    expect(error.problem.title, 'Something went wrong');
  });

  test('error.problem reads a failure that did not pass the interceptor', () async {
    final dio = Dio()..httpClientAdapter = _Adapter((_) => _json(404, {'title': 'No such order'}));
    final error = await _failure(dio.get<void>('https://api.example.com/orders/7'));
    expect(error.error, isNot(isA<ProblemException>()));
    expect(error.problem.code, 'NotFound');
    expect(error.problem.title, 'No such order');
  });
}
