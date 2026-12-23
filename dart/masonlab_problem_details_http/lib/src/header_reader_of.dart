import 'package:masonlab_problem_details/masonlab_problem_details.dart';

/// Reads package:http's header map by name, ignoring case.
HeaderReader headerReaderOf(Map<String, String> headers) {
  final lower = {for (final MapEntry(:key, :value) in headers.entries) key.toLowerCase(): value};
  return (name) => lower[name.toLowerCase()];
}
