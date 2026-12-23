/// Whether a decoded body looks like problem details: a JSON object with at least one RFC 9457 member or a code.
bool isProblemDetails(Object? body) =>
    body is Map &&
    (body.containsKey('title') || body.containsKey('type') || body.containsKey('detail') || body.containsKey('code'));
