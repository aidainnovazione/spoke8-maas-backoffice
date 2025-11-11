export function hasSomeString(
  a: string | string[],
  b: string | string[],
  exactMatch = false,
): boolean {
  if (!a || !b) return false;
  if (Array.isArray(a)) return a.some((i) => hasSomeString(i, b, exactMatch));
  if (Array.isArray(b)) return b.some((i) => hasSomeString(a, i, exactMatch));
  return exactMatch
    ? a.toLowerCase() == b.toLowerCase()
    : a.toLowerCase().includes(b.toLowerCase());
}
export const snakeCase = (value: string) => {
  return value
    .replace(/\d+/g, ' ')
    .split(/ |\B(?=[A-Z])/)
    .map((word) => word.toLowerCase())
    .join('_');
};

/**
 * Groups an array of objects by a specified key.
 *
 * @param {T[]} array - The array to group.
 * @param {(item: T) => K} keyGetter - A function that returns the key to group by.
 * @returns {Record<K, T[]>} - An object with keys corresponding to group names and values as arrays of grouped items.
 */
export function groupByUtil(
  array: any,
  keyGetter: any,
): { [key: string]: any[] } {
  return array.reduce((result: { [key: string]: any[] }, currentItem: any) => {
    const key = keyGetter(currentItem);
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(currentItem);
    return result;
  }, {});
}
