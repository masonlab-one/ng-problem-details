/// Reads one response header by name, ignoring case; null when it is missing.
typedef HeaderReader = String? Function(String name);

/// A failed response as any HTTP client reports it: what [problemFrom] reads a problem from.
final class ProblemSource {
  /// Describes a failed response.
  const ProblemSource({required this.status, this.reasonPhrase, this.header, this.body});

  /// The HTTP status; 0 when no response arrived.
  final int status;

  /// The reason phrase, if the client keeps it. HTTP/2 has none; `OK` and `Unknown Error` are never used as a title.
  final String? reasonPhrase;

  /// Reads the response headers, for the correlation id.
  final HeaderReader? header;

  /// The decoded body: a map for a JSON object, a string for text, or null. See [parseProblemBody].
  final Object? body;
}
