import 'package:dio/dio.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_dio/src/body_of.dart';
import 'package:masonlab_problem_details_dio/src/problem_from_dio_body.dart';

/// The problem a [DioException] describes, read synchronously from its response.
///
/// A response body of a map, a string or bytes is read; a streamed body (`ResponseType.stream`) is not, so its title
/// falls back to the reason phrase. The [ProblemInterceptor] reads streamed bodies too. No response (offline, a
/// timeout, a refused certificate) is the `Network` problem.
ApiProblem problemFromDio(DioException error, [ProblemOptions options = const ProblemOptions()]) =>
    problemFromDioBody(error, bodyOf(error.response?.data), options);
