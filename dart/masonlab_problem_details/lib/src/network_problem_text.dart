/// The text of the problem for a request that got no response.
final class NetworkProblemText {
  /// Creates the text; pass translated strings to show it in the user's language.
  const NetworkProblemText({required this.title, this.detail});

  /// The summary to show.
  final String title;

  /// The explanation to show under the title.
  final String? detail;
}
