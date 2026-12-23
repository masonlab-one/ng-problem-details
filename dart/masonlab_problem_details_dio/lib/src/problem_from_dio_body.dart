import 'package:dio/dio.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';

/// The problem a [DioException] describes, with its response body already decoded.

ApiProblem problemFromDioBody(DioException error, Object? body, [ProblemOptions options = const ProblemOptions()]) {
  final response = error.response;
  return problemFrom(
    ProblemSource(
      status: response?.statusCode ?? 0,
      reasonPhrase: response?.statusMessage,
      header: response == null ? null : (name) => response.headers[name]?.firstOrNull,
      body: body,
    ),
    options,
  );
}
