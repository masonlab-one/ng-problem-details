import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:test/test.dart';

void main() {
  test('problemOf unwraps a ProblemException and ignores anything else', () {
    const problem = ApiProblem(status: 404, code: 'NotFound', title: 'Not Found');
    expect(problemOf(const ProblemException(problem)), same(problem));
    expect(problemOf(StateError('x')), isNull);
    expect(problemOf(null), isNull);
  });

  test('ProblemException reads as the detail, else the title', () {
    const withDetail = ApiProblem(status: 400, code: 'Validation', title: 'Invalid', detail: 'Email is taken');
    expect(const ProblemException(withDetail).toString(), 'ProblemException: Email is taken');
    const titleOnly = ApiProblem(status: 404, code: 'NotFound', title: 'Not Found');
    expect(const ProblemException(titleOnly).toString(), 'ProblemException: Not Found');
  });

  test('parseProblemBody decodes JSON, keeps other text and drops blanks', () {
    expect(parseProblemBody('{"title":"x"}'), {'title': 'x'});
    expect(parseProblemBody('<html>Bad gateway</html>'), '<html>Bad gateway</html>');
    expect(parseProblemBody('  '), isNull);
  });

  test('isProblemDetails needs an object with an RFC 9457 member or a code', () {
    expect(isProblemDetails({'title': 'x'}), isTrue);
    expect(isProblemDetails({'code': 'X'}), isTrue);
    expect(isProblemDetails({'message': 'x'}), isFalse);
    expect(isProblemDetails(['title']), isFalse);
    expect(isProblemDetails('title'), isFalse);
  });
}
