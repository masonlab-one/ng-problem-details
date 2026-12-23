import 'package:dio/dio.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_dio/src/problem_from_dio.dart';

/// Reads the problem of a failed Dio call.
extension DioExceptionProblem on DioException {
  /// The problem this failure describes: the one the [ProblemInterceptor] put on it, or else read from the response
  /// with the default options.
  ApiProblem get problem => switch (error) {
    final ProblemException exception => exception.problem,
    _ => problemFromDio(this),
  };
}
