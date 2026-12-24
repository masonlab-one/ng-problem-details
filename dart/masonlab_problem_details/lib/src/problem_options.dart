import 'package:masonlab_problem_details/src/network_problem_text.dart';

/// How a response is read into an [ApiProblem]. Every member has a default.
final class ProblemOptions {
  /// Creates options; leave a member out to keep its default.
  const ProblemOptions({
    this.correlationIdHeaders = const ['X-Correlation-ID', 'X-Request-ID'],
    this.correlationIdKeys = const ['correlationId', 'traceId', 'requestId'],
    this.codeKeys = const ['code', 'errorCode'],
    this.codeForStatus,
    this.fallbackTitle,
    this.networkProblem = defaultNetworkProblem,
  });

  /// The network problem text used when [networkProblem] is not set.
  static const defaultNetworkProblem = NetworkProblemText(
    title: 'The server could not be reached',
    detail: 'Check the connection and try again.',
  );

  /// Response headers that may carry the correlation id, tried in order after the body.
  final List<String> correlationIdHeaders;

  /// Body members that may carry the correlation id, tried in order. ASP.NET Core adds `traceId` to every problem it
  /// writes.
  final List<String> correlationIdKeys;

  /// Body members that may carry the error code, tried in order.
  final List<String> codeKeys;

  /// The code for a problem that arrived without one. Defaults to [codeForStatus].
  final String Function(int status)? codeForStatus;

  /// The title for a problem whose body has none, instead of the reason phrase ("Not Found"). Use it to keep raw HTTP
  /// wording off the screen or to translate it. A blank value is ignored. To pick text per status or by a locale that
  /// changes at run time, check [ApiProblem.titleSource] or [ApiProblem.serverTitle] where you show the problem.
  final String? fallbackTitle;

  /// What to show when no response arrived. Override it to translate the text.
  final NetworkProblemText networkProblem;
}
