import 'package:masonlab_problem_details/src/api_problem.dart';
import 'package:masonlab_problem_details/src/problem_options.dart';

/// Where [ApiProblem.title] came from, so an app can show its own text when the server sent no title.
enum ProblemTitleSource {
  /// The body's `title`: written by the server for this failure.
  server,

  /// [ProblemOptions.fallbackTitle], because the body had no title.
  fallback,

  /// The response's reason phrase, or the standard phrase for its status ("Service Unavailable"), because neither the
  /// body nor the options had a title.
  status,

  /// [ProblemOptions.networkProblem], because no response arrived.
  network,
}
