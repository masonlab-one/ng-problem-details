/// A field name in one comparable form: lower case, dot separated, with no JSON path or pointer prefix.
///
/// `$.Items[0].Name`, `#/items/0/name` and `items.0.name` all become `items.0.name`.
String normaliseFieldPath(String field) => field
    .trim()
    .replaceFirst(RegExp(r'^\$\.?'), '')
    .replaceFirst(RegExp('^#'), '')
    .replaceFirst(RegExp('^/'), '')
    .replaceAllMapped(RegExp(r'\[(\w+)\]'), (match) => '.${match[1]}')
    .replaceAll('/', '.')
    .replaceFirst(RegExp(r'^\.'), '')
    .toLowerCase();
