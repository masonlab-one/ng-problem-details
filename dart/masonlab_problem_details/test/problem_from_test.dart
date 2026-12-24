import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:test/test.dart';

ApiProblem failure(
  int status,
  Object? body, {
  Map<String, String> headers = const {},
  String? reasonPhrase,
  ProblemOptions options = const ProblemOptions(),
}) {
  final lower = {for (final MapEntry(:key, :value) in headers.entries) key.toLowerCase(): value};
  return problemFrom(
    ProblemSource(status: status, reasonPhrase: reasonPhrase, header: (name) => lower[name.toLowerCase()], body: body),
    options,
  );
}

void main() {
  group('problemFrom', () {
    test('reads every RFC 9457 member and keeps the rest as extensions', () {
      final problem = failure(409, {
        'type': 'https://example.com/probs/out-of-credit',
        'title': 'You do not have enough credit.',
        'status': 409,
        'detail': 'Your current balance is 30, but that costs 50.',
        'instance': '/account/12345/msgs/abc',
        'balance': 30,
        'accounts': ['/account/12345'],
      });
      expect(problem.status, 409);
      expect(problem.type, 'https://example.com/probs/out-of-credit');
      expect(problem.code, 'Conflict');
      expect(problem.title, 'You do not have enough credit.');
      expect(problem.detail, 'Your current balance is 30, but that costs 50.');
      expect(problem.instance, '/account/12345/msgs/abc');
      expect(problem.fieldErrors, isEmpty);
      expect(problem.correlationId, isNull);
      expect(problem.extensions, {
        'balance': 30,
        'accounts': ['/account/12345'],
      });
      expect(problem.isNetwork, isFalse);
    });

    test('uses the body code, never the type URI', () {
      final problem = failure(400, {'type': 'https://example.com/probs/x', 'title': 'Bad', 'code': 'Email.Taken'});
      expect(problem.code, 'Email.Taken');
    });

    test('reads a numeric code as text and honours custom code keys', () {
      expect(failure(400, {'title': 'Bad', 'errorCode': 4001}).code, '4001');
      expect(
        failure(400, {'title': 'Bad', 'reason': 'Quota'}, options: const ProblemOptions(codeKeys: ['reason'])).code,
        'Quota',
      );
    });

    for (final (status, code) in [
      (400, 'Validation'),
      (422, 'Validation'),
      (401, 'Unauthorized'),
      (403, 'Forbidden'),
      (404, 'NotFound'),
      (409, 'Conflict'),
      (429, 'TooManyRequests'),
      (500, 'Unexpected'),
      (503, 'Unexpected'),
    ]) {
      test('gives status $status without a code the code $code', () {
        expect(failure(status, {'title': 'x'}).code, code);
      });
    }

    test('lets the app map statuses to its own codes', () {
      final problem = failure(503, null, options: ProblemOptions(codeForStatus: (status) => 'Http$status'));
      expect(problem.code, 'Http503');
    });

    test('turns a request that never got a response into the Network problem', () {
      final problem = failure(0, null);
      expect(problem.status, 0);
      expect(problem.code, 'Network');
      expect(problem.title, 'The server could not be reached');
      expect(problem.detail, 'Check the connection and try again.');
      expect(problem.isNetwork, isTrue);
    });

    test('lets the app translate the Network problem', () {
      final problem = failure(
        0,
        null,
        options: const ProblemOptions(networkProblem: NetworkProblemText(title: 'سرور سے رابطہ نہیں ہو سکا')),
      );
      expect(problem.title, 'سرور سے رابطہ نہیں ہو سکا');
      expect(problem.detail, isNull);
    });

    test('falls back to the reason phrase, then a fixed title, never an empty one', () {
      expect(failure(502, '<html>Bad gateway</html>', reasonPhrase: 'Bad Gateway').title, 'Bad Gateway');
      // HTTP/2 has no reason phrase; some clients then fill in 'OK' or 'Unknown Error'.
      expect(failure(502, null, reasonPhrase: '').title, 'Bad Gateway');
      expect(failure(500, null, reasonPhrase: 'OK').title, 'Internal Server Error');
      expect(failure(599, null, reasonPhrase: 'Unknown Error').title, 'Request failed');
      expect(failure(500, {'title': '  '}, reasonPhrase: 'Internal Server Error').title, 'Internal Server Error');
    });

    test('uses fallbackTitle for a problem without a title, never over the body title', () {
      const options = ProblemOptions(fallbackTitle: 'Something went wrong');
      expect(failure(502, '<html>', reasonPhrase: 'Bad Gateway', options: options).title, 'Something went wrong');
      expect(failure(404, {'title': '  ', 'code': 'NotFound'}, options: options).title, 'Something went wrong');
      expect(failure(400, {'title': 'Email is taken'}, options: options).title, 'Email is taken');
      expect(
        failure(
          500,
          null,
          reasonPhrase: 'OK',
          options: const ProblemOptions(fallbackTitle: ' '),
        ).title,
        'Internal Server Error',
      );
      expect(failure(0, null, options: options).title, 'The server could not be reached');
    });

    test('says where the title came from, so the app can show its own text', () {
      const options = ProblemOptions(fallbackTitle: 'Something went wrong');
      final server = failure(400, {'title': 'Email is taken'}, options: options);
      final fallback = failure(503, '<html>', reasonPhrase: 'Service Unavailable', options: options);
      final status = failure(503, '<html>', reasonPhrase: 'Service Unavailable');
      final network = failure(0, null);

      expect(
        [server.titleSource, fallback.titleSource, status.titleSource, network.titleSource],
        [ProblemTitleSource.server, ProblemTitleSource.fallback, ProblemTitleSource.status, ProblemTitleSource.network],
      );
      expect(server.serverTitle, 'Email is taken');
      expect(status.title, 'Service Unavailable');
      expect(status.serverTitle, isNull);
      expect(fallback.serverTitle, isNull);
      expect(network.serverTitle, isNull);
      expect(const ApiProblem(status: 404, code: 'NotFound', title: 'Order not found').serverTitle, 'Order not found');
    });

    test('ignores a body that is not a problem', () {
      final problem = failure(500, ['not', 'a', 'problem'], reasonPhrase: 'Internal Server Error');
      expect(problem.code, 'Unexpected');
      expect(problem.title, 'Internal Server Error');
      expect(problem.extensions, isEmpty);
    });

    group('correlation id', () {
      test('prefers the body over the header', () {
        final problem = failure(
          500,
          {'title': 'x', 'correlationId': 'body-id'},
          headers: {'X-Correlation-ID': 'header-id'},
        );
        expect(problem.correlationId, 'body-id');
      });

      test('reads the traceId ASP.NET Core adds', () {
        expect(failure(500, {'title': 'x', 'traceId': '00-abc-def-01'}).correlationId, '00-abc-def-01');
      });

      test('falls back to a header, also for a network failure', () {
        expect(failure(502, null, headers: {'X-Request-ID': 'req-1'}).correlationId, 'req-1');
        expect(failure(0, null, headers: {'X-Correlation-ID': 'c-1'}).correlationId, 'c-1');
      });

      test('honours custom header and body names', () {
        const options = ProblemOptions(correlationIdHeaders: ['Request-Id'], correlationIdKeys: ['ref']);
        expect(failure(500, {'title': 'x', 'ref': 'r-9'}, options: options).correlationId, 'r-9');
        expect(failure(500, {'title': 'x'}, headers: {'Request-Id': 'h-9'}, options: options).correlationId, 'h-9');
      });
    });

    group('field errors', () {
      test('reads the ASP.NET Core dictionary', () {
        final problem = failure(400, {
          'type': 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          'title': 'One or more validation errors occurred.',
          'status': 400,
          'errors': {
            'Email': ['Email is required.'],
            'Lines[0].Quantity': ['Must be positive.', 'Must be whole.'],
          },
          'traceId': '00-1-2-01',
        });
        expect(problem.code, 'Validation');
        expect(problem.fieldErrors, {
          'Email': ['Email is required.'],
          'Lines[0].Quantity': ['Must be positive.', 'Must be whole.'],
        });
        expect(problem.correlationId, '00-1-2-01');
      });

      test('reads the RFC 9457 errors array with JSON pointers, keeping messages without a pointer', () {
        final problem = failure(422, {
          'title': 'Your request is not valid.',
          'errors': [
            {'detail': 'must be a positive integer', 'pointer': '#/age'},
            {'detail': "must be 'green', 'red' or 'blue'", 'pointer': '#/profile/color'},
            {'detail': 'Something about the whole request'},
            'A plain message',
          ],
        });
        expect(problem.fieldErrors, {
          '#/age': ['must be a positive integer'],
          '#/profile/color': ["must be 'green', 'red' or 'blue'"],
          '': ['Something about the whole request', 'A plain message'],
        });
      });

      test('reads RFC 7807 invalid-params', () {
        final problem = failure(400, {
          'type': 'https://example.net/validation-error',
          'title': "Your request parameters didn't validate.",
          'invalid-params': [
            {'name': 'age', 'reason': 'must be a positive integer'},
            {'name': 'color', 'reason': "must be 'green', 'red' or 'blue'"},
          ],
        });
        expect(problem.fieldErrors, {
          'age': ['must be a positive integer'],
          'color': ["must be 'green', 'red' or 'blue'"],
        });
      });

      test('accepts a single message instead of a list and drops what is not text', () {
        final problem = failure(400, {
          'title': 'x',
          'errors': {
            'name': 'Required',
            'age': [42, '', 'Too young'],
          },
        });
        expect(problem.fieldErrors, {
          'name': ['Required'],
          'age': ['Too young'],
        });
      });
    });
  });

  group('errorsFor', () {
    final problem = failure(400, {
      'title': 'x',
      'errors': {
        'Email': ['Email is required.'],
        r'$.lines[0].quantity': ['Must be positive.'],
        'Address.City': ['Unknown city.'],
      },
    });

    test('matches regardless of case', () {
      expect(problem.errorsFor('email'), ['Email is required.']);
      expect(problem.errorsFor('address.city'), ['Unknown city.']);
    });

    test('matches indexer, dotted and pointer paths alike', () {
      expect(problem.errorsFor('lines[0].quantity'), ['Must be positive.']);
      expect(problem.errorsFor('lines.0.quantity'), ['Must be positive.']);
      expect(problem.errorsFor('#/lines/0/quantity'), ['Must be positive.']);
    });

    test('gives an empty list for an unknown field', () {
      expect(problem.errorsFor('phone'), isEmpty);
    });

    test('merges keys that name the same field', () {
      final merged = failure(400, {
        'title': 'x',
        'errors': {
          'Email': ['a'],
          'email': ['b'],
        },
      });
      expect(merged.errorsFor('EMAIL'), ['a', 'b']);
    });
  });

  group('normaliseFieldPath', () {
    for (final (input, expected) in [
      ('Email', 'email'),
      (r'$.Email', 'email'),
      (r'$', ''),
      ('#/profile/color', 'profile.color'),
      ('/items/0/name', 'items.0.name'),
      ('Items[0].Name', 'items.0.name'),
      (r'$.items[12].tags[0]', 'items.12.tags.0'),
      ('  Name  ', 'name'),
    ]) {
      test('turns "$input" into "$expected"', () {
        expect(normaliseFieldPath(input), expected);
      });
    }
  });
}
