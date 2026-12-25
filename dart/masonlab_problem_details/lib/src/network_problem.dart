import 'package:masonlab_problem_details/src/api_problem.dart';
import 'package:masonlab_problem_details/src/problem_options.dart';
import 'package:masonlab_problem_details/src/problem_title_source.dart';

/// The problem for a request that got no response: status 0, code `Network`, with the text of
/// [ProblemOptions.networkProblem].
ApiProblem networkProblem([ProblemOptions options = const ProblemOptions(), String? correlationId]) => ApiProblem(
  status: 0,
  code: 'Network',
  title: options.networkProblem.title,
  titleSource: ProblemTitleSource.network,
  detail: options.networkProblem.detail,
  correlationId: correlationId,
);
