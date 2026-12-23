import 'dart:convert';

import 'package:http/http.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_http/src/header_reader_of.dart';

/// Reads the body of a failed [StreamedResponse] and returns the problem it describes. A body that cannot be read still
/// leaves the status and headers.
Future<ApiProblem> readStreamedProblem(
  StreamedResponse response, [
  ProblemOptions options = const ProblemOptions(),
]) async {
  var text = '';
  try {
    text = utf8.decode(await response.stream.toBytes(), allowMalformed: true);
  } on Exception {
    // The connection dropped while the body was read: the status and headers are still worth reporting.
  }
  return problemFrom(
    ProblemSource(
      status: response.statusCode,
      reasonPhrase: response.reasonPhrase,
      header: headerReaderOf(response.headers),
      body: parseProblemBody(text),
    ),
    options,
  );
}
