import 'dart:io';

import 'package:dio/dio.dart';
import 'package:masonlab_problem_details_dio/masonlab_problem_details_dio.dart';

/// Posts a new user and shows what went wrong, whatever went wrong.
Future<void> main() async {
  final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'))..interceptors.add(ProblemInterceptor());
  try {
    await dio.post<void>('/users', data: {'email': ''});
  } on DioException catch (error) {
    final problem = error.problem;
    switch (problem.code) {
      case 'Network':
        stdout.writeln('Offline: ${problem.title}');
      case 'Validation':
        stdout.writeln('Email: ${problem.errorsFor('email').join(' ')}');
      default:
        stdout.writeln('${problem.title} (reference ${problem.correlationId ?? 'none'})');
    }
  }
}
