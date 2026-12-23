import 'dart:convert';

/// Decodes a response body's text: the JSON value when it is JSON, the text itself otherwise, null when blank.
Object? parseProblemBody(String text) {
  if (text.trim().isEmpty) {
    return null;
  }
  try {
    return jsonDecode(text);
  } on FormatException {
    return text;
  }
}
