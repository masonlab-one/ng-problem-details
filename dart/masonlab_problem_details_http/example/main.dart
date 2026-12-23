import 'dart:convert';
import 'dart:io';

import 'package:masonlab_problem_details_http/masonlab_problem_details_http.dart';

/// Posts a new user and shows what went wrong, whatever went wrong.
Future<void> main() async {
  final client = ProblemClient(options: const ProblemOptions(fallbackTitle: 'Something went wrong'));
  try {
    await client.post(
      Uri.parse('https://api.example.com/users'),
      headers: {'content-type': 'application/json'},
      body: jsonEncode({'email': ''}),
    );
  } on ProblemException catch (error) {
    final problem = error.problem;
    switch (problem.code) {
      case 'Network':
        stdout.writeln('Offline: ${problem.title}');
      case 'Validation':
        stdout.writeln('Email: ${problem.errorsFor('email').join(' ')}');
      default:
        stdout.writeln('${problem.title} (reference ${problem.correlationId ?? 'none'})');
    }
  } finally {
    client.close();
  }
}
