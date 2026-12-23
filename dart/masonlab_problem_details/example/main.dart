import 'dart:io';

import 'package:masonlab_problem_details/masonlab_problem_details.dart';

/// Reads a typical ASP.NET Core validation problem and prints what a form would show.
void main() {
  const body = '''
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "Email": ["Email is required."], "Lines[0].Quantity": ["Must be positive."] },
  "traceId": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"
}''';
  final problem = problemFrom(ProblemSource(status: 400, body: parseProblemBody(body)));

  stdout
    ..writeln('${problem.code}: ${problem.title}')
    ..writeln('email: ${problem.errorsFor('email')}')
    ..writeln('quantity: ${problem.errorsFor('lines.0.quantity')}')
    ..writeln('quote to support: ${problem.correlationId}');
}
