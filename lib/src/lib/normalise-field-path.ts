/**
 * A field name in one comparable form: lower case, dot separated, with no JSON path or pointer prefix.
 * `$.Items[0].Name`, `#/items/0/name` and `items.0.name` all become `items.0.name`.
 */
export function normaliseFieldPath(field: string): string {
  return field
    .trim()
    .replace(/^\$\.?/, '')
    .replace(/^#/, '')
    .replace(/^\//, '')
    .replace(/\[(\w+)\]/g, '.$1')
    .replace(/\//g, '.')
    .replace(/^\./, '')
    .toLowerCase();
}
