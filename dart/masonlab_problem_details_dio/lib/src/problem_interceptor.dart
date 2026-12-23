import 'dart:async';
import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_dio/src/body_of.dart';
import 'package:masonlab_problem_details_dio/src/problem_from_dio_body.dart';

/// A Dio interceptor that puts a [ProblemException] on every failed call's [DioException.error], so every feature
/// reads the same [ApiProblem]: `error.problem`.
///
/// A cancelled request is passed on unchanged: the caller asked for it. Add it last, after interceptors that retry or
/// refresh a token, so it sees only the failures they could not recover from.
///
/// ```dart
/// final dio = Dio()..interceptors.add(ProblemInterceptor());
/// try {
///   await dio.post<void>('/users', data: body);
/// } on DioException catch (error) {
///   showError(error.problem.title);
/// }
/// ```
final class ProblemInterceptor extends Interceptor {
  /// Creates the interceptor; [options] set how failed responses are read.
  ProblemInterceptor({this.options = const ProblemOptions()});

  /// How failed responses are read.
  final ProblemOptions options;

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    if (err.type == DioExceptionType.cancel || err.error is ProblemException) {
      handler.next(err);
      return;
    }
    unawaited(
      _body(err.response?.data).then((body) {
        final problem = problemFromDioBody(err, body, options);
        handler.next(err.copyWith(error: ProblemException(problem, cause: err.error)));
      }),
    );
  }

  Future<Object?> _body(Object? data) async {
    if (data is! ResponseBody) {
      return bodyOf(data);
    }
    try {
      final bytes = await data.stream.fold<List<int>>(<int>[], (all, chunk) => all..addAll(chunk));
      return parseProblemBody(utf8.decode(bytes, allowMalformed: true));
    } on Exception {
      // The connection dropped while the body was read: the status and headers are still worth reporting.
      return null;
    }
  }
}
