import 'package:masonlab_problem_details/src/normalise_field_path.dart';
import 'package:masonlab_problem_details/src/problem_title_source.dart';

/// Every HTTP failure in one normalised shape, so no feature parses an error response itself.
///
/// A request that never got a response (offline, a dropped connection, a refused certificate) has [status] 0 and the
/// `Network` [code].
final class ApiProblem {
  /// Creates a problem. Usually [problemFrom] or [networkProblem] makes one for you.
  const ApiProblem({
    required this.status,
    required this.code,
    required this.title,
    this.titleSource = ProblemTitleSource.server,
    this.type = 'about:blank',
    this.detail,
    this.instance,
    this.fieldErrors = const {},
    this.correlationId,
    this.extensions = const {},
  });

  /// The HTTP status; 0 when no response arrived.
  final int status;

  /// The RFC 9457 `type` URI, `about:blank` when the server sent none.
  final String type;

  /// A short, stable code to branch on: the body's `code` (see [ProblemOptions.codeKeys]), or else the code its status
  /// implies (see [codeForStatus]), or `Network`.
  final String code;

  /// The summary to show. Never empty: when the body has no title it is [ProblemOptions.fallbackTitle] or the status's
  /// reason phrase, and [titleSource] says which.
  final String title;

  /// Where [title] came from. [ProblemTitleSource.server] unless [problemFrom] or [networkProblem] filled it in.
  final ProblemTitleSource titleSource;

  /// [title] when the server wrote it, else null: `problem.detail ?? problem.serverTitle ?? l10n.somethingWentWrong`
  /// shows the app's own text instead of protocol wording such as "Service Unavailable".
  String? get serverTitle => titleSource == ProblemTitleSource.server ? title : null;

  /// The occurrence-specific explanation, when the server sent one.
  final String? detail;

  /// The RFC 9457 `instance`, when the server sent one.
  final String? instance;

  /// Validation messages by field, as the server names the field. Look a field up with [errorsFor], which ignores
  /// case and JSON path or pointer prefixes. Messages that belong to no field are under the empty key.
  final Map<String, List<String>> fieldErrors;

  /// The id the server logged this request under: quote it when reporting the failure.
  final String? correlationId;

  /// Every member of the body that is not one of the RFC 9457 members.
  final Map<String, Object?> extensions;

  /// Whether no response arrived.
  bool get isNetwork => status == 0;

  /// The messages for one field, however the server or the caller spells its path: `Lines[1].Quantity`,
  /// `#/lines/1/quantity` and `lines.1.quantity` all find the same messages.
  List<String> errorsFor(String field) {
    final wanted = normaliseFieldPath(field);
    return [
      for (final MapEntry(:key, :value) in fieldErrors.entries)
        if (normaliseFieldPath(key) == wanted) ...value,
    ];
  }

  @override
  String toString() => 'ApiProblem($status $code: $title${detail == null ? '' : ' - $detail'})';
}
