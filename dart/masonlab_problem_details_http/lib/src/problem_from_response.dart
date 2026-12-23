import 'dart:convert';

import 'package:http/http.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_http/src/header_reader_of.dart';

/// The problem a failed [Response] describes: its status, reason phrase, correlation header and problem details body.
///
/// The body is read as UTF-8 (RFC 9457's charset), whatever the response's content type says.
ApiProblem problemFromResponse(Response response, [ProblemOptions options = const ProblemOptions()]) => problemFrom(
  ProblemSource(
    status: response.statusCode,
    reasonPhrase: response.reasonPhrase,
    header: headerReaderOf(response.headers),
    body: parseProblemBody(utf8.decode(response.bodyBytes, allowMalformed: true)),
  ),
  options,
);
