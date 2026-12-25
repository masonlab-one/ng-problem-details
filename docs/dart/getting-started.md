# Dart and Flutter: getting started

_Step 1 of 5 in the [Dart reading order](../README.md#dart-and-flutter)._

The rules this repository's TypeScript packages use ship for Dart too, as three packages released together. A Flutter
app and an Angular app on the same API then read every failure the same way: the same `code`, the same title rules,
the same field errors.

```mermaid
flowchart LR
    subgraph Core["masonlab_problem_details (pure Dart)"]
        PF["problemFrom"]
        AP["ApiProblem<br/>errorsFor(field)"]
        PE["ProblemException"]
        PO["ProblemOptions"]
    end
    HTTP["masonlab_problem_details_http<br/>ProblemClient"] --> PF
    DIO["masonlab_problem_details_dio<br/>ProblemInterceptor<br/>error.problem"] --> PF
    PF --> AP
    AP --> PE
```

| Package                         | Use it with                                   | Page                      |
| ------------------------------- | --------------------------------------------- | ------------------------- |
| `masonlab_problem_details`      | Any client; the rules, no dependencies        | [Reference](reference.md) |
| `masonlab_problem_details_http` | [package:http](https://pub.dev/packages/http) | [package:http](http.md)   |
| `masonlab_problem_details_dio`  | [Dio](https://pub.dev/packages/dio)           | [Dio](dio.md)             |

Needs Dart 3.8 or later (Flutter 3.32 or later). Runs on every platform: Android, iOS, the web (JavaScript and
WebAssembly), Windows, macOS and Linux.

## 1. Install the package for your client

```bash
flutter pub add masonlab_problem_details_dio   # or masonlab_problem_details_http
```

Each client package re-exports the core, so one import is enough.

## 2. Turn failures into problems

```dart
final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'))..interceptors.add(ProblemInterceptor());
```

or, with package:http:

```dart
final client = ProblemClient();
```

## 3. Show the problem

```dart
try {
  await dio.post<void>('/users', data: user);
} on DioException catch (error) {
  final problem = error.problem; // ProblemException's problem with package:http
  switch (problem.code) {
    case 'Validation':
      setState(() => emailError = problem.errorsFor('email').firstOrNull);
    case 'Network':
      showSnackBar(problem.title); // "The server could not be reached"
    default:
      showSnackBar('${problem.title} (${problem.correlationId ?? 'no reference'})');
  }
}
```

## 4. Translate the fixed text

The only text the packages make up is the network problem and, when a body has no title, the reason phrase. Give
your own, in the user's language:

```dart
ProblemOptions(
  networkProblem: NetworkProblemText(title: l10n.offlineTitle, detail: l10n.offlineDetail),
  fallbackTitle: l10n.somethingWentWrong,
)
```

`fallbackTitle` is fixed when the options are made. When the text depends on the status, or on a language the user can
change while the app runs, pick it where you show the problem instead. `serverTitle` is the title only when the server
wrote it, and `titleSource` says where any title came from (`server`, `fallback`, `status` or `network`):

```dart
final text = problem.detail ?? problem.serverTitle ?? l10n.somethingWentWrong;
```

## How a failure becomes a problem

The rules are the same as in [Normalise a problem](../flows/normalise-problem.md): status, `code` from the body or
the status, a title that is never empty, field errors from ASP.NET Core, RFC 9457 and RFC 7807 shapes, and the
correlation id from the body or a header.

---

Next: [Use package:http with Dart](http.md) · [Use Dio with Dart](dio.md) · [Reference](reference.md) ·
[Troubleshooting and FAQ](troubleshooting.md)
