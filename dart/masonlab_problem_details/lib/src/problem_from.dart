import 'package:masonlab_problem_details/src/api_problem.dart';
import 'package:masonlab_problem_details/src/code_for_status.dart';
import 'package:masonlab_problem_details/src/is_problem_details.dart';
import 'package:masonlab_problem_details/src/network_problem.dart';
import 'package:masonlab_problem_details/src/problem_options.dart';
import 'package:masonlab_problem_details/src/problem_source.dart';
import 'package:masonlab_problem_details/src/problem_title_source.dart';

const _standardMembers = {'type', 'title', 'status', 'detail', 'instance'};

const _reasonPhrases = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  408: 'Request Timeout',
  409: 'Conflict',
  410: 'Gone',
  413: 'Content Too Large',
  415: 'Unsupported Media Type',
  422: 'Unprocessable Content',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  501: 'Not Implemented',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

/// Normalises any HTTP failure into an [ApiProblem], whatever client made the call: pass its status, reason phrase,
/// headers and decoded body. Status 0 is a network failure.
ApiProblem problemFrom(ProblemSource source, [ProblemOptions options = const ProblemOptions()]) {
  final headerId = _headerCorrelationId(source, options);
  if (source.status == 0) {
    return networkProblem(options, headerId);
  }
  final body = isProblemDetails(source.body)
      ? (source.body! as Map).cast<Object?, Object?>()
      : const <Object?, Object?>{};
  final (title, titleSource) = switch ((_nonEmpty(body['title']), _nonEmpty(options.fallbackTitle))) {
    (final String server, _) => (server, ProblemTitleSource.server),
    (null, final String fallback) => (fallback, ProblemTitleSource.fallback),
    (null, null) => (_statusTitle(source), ProblemTitleSource.status),
  };
  return ApiProblem(
    status: source.status,
    type: _nonEmpty(body['type']) ?? 'about:blank',
    // Never the `type` URI: a feature comparing codes would silently never match it.
    code: _firstString(body, options.codeKeys) ?? (options.codeForStatus ?? codeForStatus)(source.status),
    title: title,
    titleSource: titleSource,
    detail: _nonEmpty(body['detail']),
    instance: _nonEmpty(body['instance']),
    fieldErrors: _fieldErrors(body),
    // The body's id is the one the server logged; a header is the fallback for responses built elsewhere (a gateway).
    correlationId: _firstString(body, options.correlationIdKeys) ?? headerId,
    extensions: {
      for (final MapEntry(:key, :value) in body.entries)
        if (key is String && !_standardMembers.contains(key)) key: value,
    },
  );
}

/// Field errors from the three shapes servers use:
/// - ASP.NET Core: `errors: { "Email": ["..."] }`
/// - RFC 9457's example: `errors: [{ "detail": "...", "pointer": "#/age" }]`
/// - RFC 7807's example: `"invalid-params": [{ "name": "age", "reason": "..." }]`
/// Messages without a field (an `errors` entry with no pointer) are kept under the empty key.
Map<String, List<String>> _fieldErrors(Map<Object?, Object?> body) {
  final result = <String, List<String>>{};
  void add(String field, Object? message) {
    if (message is String && message.isNotEmpty) {
      (result[field] ??= []).add(message);
    }
  }

  switch (body['errors']) {
    case final List<Object?> errors:
      for (final entry in errors) {
        if (entry is String) {
          add('', entry);
        } else if (entry is Map) {
          final field = entry['pointer'] ?? entry['field'] ?? entry['name'];
          add(field is String ? field : '', entry['detail'] ?? entry['message'] ?? entry['reason']);
        }
      }
    case final Map<Object?, Object?> errors:
      for (final MapEntry(:key, :value) in errors.entries) {
        if (key is! String) {
          continue;
        }
        if (value is List) {
          for (final message in value) {
            add(key, message);
          }
        } else {
          add(key, value);
        }
      }
  }
  if (body['invalid-params'] case final List<Object?> invalidParams) {
    for (final entry in invalidParams) {
      if (entry is Map && entry['name'] is String) {
        add(entry['name'] as String, entry['reason']);
      }
    }
  }
  return result;
}

/// A title for a failure without one in its body. HTTP/2 has no reason phrase, and some clients then fill in `OK` or
/// `Unknown Error`, neither of which may become the title of a failure.
String _statusTitle(ProblemSource source) {
  final text = _nonEmpty(source.reasonPhrase);
  if (text != null && text != 'OK' && text != 'Unknown Error') {
    return text;
  }
  return _reasonPhrases[source.status] ?? 'Request failed';
}

String? _headerCorrelationId(ProblemSource source, ProblemOptions options) {
  final header = source.header;
  if (header == null) {
    return null;
  }
  for (final name in options.correlationIdHeaders) {
    final value = _nonEmpty(header(name));
    if (value != null) {
      return value;
    }
  }
  return null;
}

String? _firstString(Map<Object?, Object?> body, List<String> keys) {
  for (final key in keys) {
    final value = body[key];
    if (value is num) {
      return value.toString();
    }
    final text = _nonEmpty(value);
    if (text != null) {
      return text;
    }
  }
  return null;
}

String? _nonEmpty(Object? value) => value is String && value.trim().isNotEmpty ? value : null;
