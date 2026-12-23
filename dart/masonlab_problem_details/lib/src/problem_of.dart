import 'package:masonlab_problem_details/src/api_problem.dart';
import 'package:masonlab_problem_details/src/problem_exception.dart';

/// The problem a caught error carries, or null when it is not a [ProblemException].
ApiProblem? problemOf(Object? error) => error is ProblemException ? error.problem : null;
