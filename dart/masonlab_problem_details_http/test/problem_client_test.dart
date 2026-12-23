import 'dart:convert';

import 'package:http/http.dart';
import 'package:http/testing.dart';
import 'package:masonlab_problem_details_http/masonlab_problem_details_http.dart';
import 'package:test/test.dart';

final _url = Uri.parse('https://api.example.com/users');

Future<ApiProblem> problemOfCall(Client client) async {
  try {
    await client.post(_url, body: '{}');
  } on ProblemException catch (error) {
    return error.problem;
  }
  fail('the call did not throw a ProblemException');
}

void main() {
  test('passes successful responses through untouched', () async {
    final client = ProblemClient(inner: MockClient((_) async => Response('{"id":1}', 201)));
    final response = await client.post(_url, body: '{}');
    expect(response.statusCode, 201);
    expect(response.body, '{"id":1}');
  });

  test('throws the problem a failed response describes, with its field errors and correlation header', () async {
    final client = ProblemClient(
      inner: MockClient(
        (_) async => Response.bytes(
          utf8.encode(
            jsonEncode({
              'title': 'One or more validation errors occurred.',
              'status': 400,
              'errors': {
                'Email': ['ای میل درج کریں۔'],
              },
            }),
          ),
          400,
          headers: {'content-type': 'application/problem+json', 'x-correlation-id': 'c-42'},
          reasonPhrase: 'Bad Request',
        ),
      ),
    );
    final problem = await problemOfCall(client);
    expect(problem.status, 400);
    expect(problem.code, 'Validation');
    expect(problem.title, 'One or more validation errors occurred.');
    expect(problem.errorsFor('email'), ['ای میل درج کریں۔']);
    expect(problem.correlationId, 'c-42');
  });

  test('reads a failure without problem details from its status', () async {
    final client = ProblemClient(
      inner: MockClient((_) async => Response('<html>Bad gateway</html>', 502, reasonPhrase: 'Bad Gateway')),
    );
    final problem = await problemOfCall(client);
    expect(problem.code, 'Unexpected');
    expect(problem.title, 'Bad Gateway');
  });

  test('turns a request that got no response into the Network problem, keeping the cause', () async {
    final cause = ClientException('Connection refused', _url);
    final client = ProblemClient(inner: MockClient((_) => throw cause));
    try {
      await client.get(_url);
      fail('no exception');
    } on ProblemException catch (error) {
      expect(error.problem.code, 'Network');
      expect(error.problem.isNetwork, isTrue);
      expect(error.cause, same(cause));
    }
  });

  test('rethrows an aborted request as it is', () async {
    final client = ProblemClient(inner: MockClient((_) => throw RequestAbortedException(_url)));
    expect(client.get(_url), throwsA(isA<RequestAbortedException>()));
  });

  test('uses the options, such as a translated network problem', () async {
    final client = ProblemClient(
      inner: MockClient((_) => throw ClientException('offline')),
      options: const ProblemOptions(networkProblem: NetworkProblemText(title: 'سرور سے رابطہ نہیں ہو سکا')),
    );
    expect((await problemOfCall(client)).title, 'سرور سے رابطہ نہیں ہو سکا');
  });

  test('reads a streamed failure, and keeps status and headers when the body breaks', () async {
    final client = ProblemClient(
      inner: MockClient.streaming(
        (_, _) async => StreamedResponse(
          Stream.error(ClientException('Connection closed while receiving data')),
          503,
          headers: {'X-Request-ID': 'r-7'},
        ),
      ),
    );
    final problem = await problemOfCall(client);
    expect(problem.status, 503);
    expect(problem.title, 'Service Unavailable');
    expect(problem.correlationId, 'r-7');
  });

  test('problemFromResponse reads a response you already have', () {
    final response = Response('{"title":"Not here","code":"Order.Missing"}', 404);
    final problem = problemFromResponse(response);
    expect(problem.code, 'Order.Missing');
    expect(problem.title, 'Not here');
  });

  test('closing the client closes the inner one', () {
    final inner = _ClosingClient();
    ProblemClient(inner: inner).close();
    expect(inner.closed, isTrue);
  });
}

final class _ClosingClient extends BaseClient {
  bool closed = false;

  @override
  Future<StreamedResponse> send(BaseRequest request) => throw UnimplementedError();

  @override
  void close() => closed = true;
}
