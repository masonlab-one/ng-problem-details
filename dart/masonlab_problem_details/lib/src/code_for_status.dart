/// The code a status implies, for a problem that arrived without one: `Validation` (400, 422), `Unauthorized`,
/// `Forbidden`, `NotFound`, `Conflict`, `TooManyRequests`, or else `Unexpected`.
String codeForStatus(int status) => switch (status) {
  400 || 422 => 'Validation',
  401 => 'Unauthorized',
  403 => 'Forbidden',
  404 => 'NotFound',
  409 => 'Conflict',
  429 => 'TooManyRequests',
  _ => 'Unexpected',
};
