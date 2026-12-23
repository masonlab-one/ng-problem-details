import 'dart:convert';

import 'package:masonlab_problem_details/masonlab_problem_details.dart';

/// Decodes a Dio response body that is already in memory: a JSON map or list stays as it is, text and bytes are parsed.
Object? bodyOf(Object? data) => switch (data) {
  final String text => parseProblemBody(text),
  final List<int> bytes => parseProblemBody(utf8.decode(bytes, allowMalformed: true)),
  final Map<Object?, Object?> map => map,
  _ => null,
};
