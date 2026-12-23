import 'package:http/http.dart';
import 'package:masonlab_problem_details/masonlab_problem_details.dart';
import 'package:masonlab_problem_details_http/src/read_streamed_problem.dart';

/// A package:http [Client] that throws a [ProblemException] for every failed call.
///
/// A response outside 200 to 299 becomes the problem its body describes. A request that got no response (offline, DNS,
/// a refused connection) becomes the `Network` problem, with the client's error as the cause. An aborted request
/// ([RequestAbortedException]) is rethrown as it is: the caller asked for it.
///
/// ```dart
/// final client = ProblemClient();
/// try {
///   await client.post(Uri.parse('https://api.example.com/users'), body: body);
/// } on ProblemException catch (error) {
///   showError(error.problem.title);
/// }
/// ```
final class ProblemClient extends BaseClient {
  /// Wraps [inner], a new [Client] by default. Closing this client closes [inner].
  ProblemClient({Client? inner, this.options = const ProblemOptions()}) : _inner = inner ?? Client();

  final Client _inner;

  /// How failed responses are read.
  final ProblemOptions options;

  @override
  Future<StreamedResponse> send(BaseRequest request) async {
    final StreamedResponse response;
    try {
      response = await _inner.send(request);
    } on RequestAbortedException {
      rethrow;
    } on ClientException catch (error, stackTrace) {
      Error.throwWithStackTrace(ProblemException(networkProblem(options), cause: error), stackTrace);
    }
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return response;
    }
    throw ProblemException(await readStreamedProblem(response, options));
  }

  @override
  void close() => _inner.close();
}
