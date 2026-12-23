import 'package:masonlab_problem_details/src/api_problem.dart';

/// Thrown for a failed HTTP call, carrying its [problem].
final class ProblemException implements Exception {
  /// Wraps a problem, with the error that caused it when there was one (a network error).
  const ProblemException(this.problem, {this.cause});

  /// The normalised problem.
  final ApiProblem problem;

  /// The client's own error, when the failure came from one, such as a connection error.
  final Object? cause;

  @override
  String toString() => 'ProblemException: ${problem.detail ?? problem.title}';
}
