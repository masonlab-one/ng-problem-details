/// RFC 9457 problem details for Dio: a [ProblemInterceptor] that puts the problem on every failed call, and
/// `error.problem` to read it.
library;

export 'package:masonlab_problem_details/masonlab_problem_details.dart';

export 'src/dio_exception_problem.dart';
export 'src/problem_from_dio.dart';
export 'src/problem_interceptor.dart';
