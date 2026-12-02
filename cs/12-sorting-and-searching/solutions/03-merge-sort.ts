// Reference solution for exercise 03: merge sort.

export function mergeSorted(
  left: readonly number[],
  right: readonly number[],
): number[] {
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    // Both positions are inside their arrays, so neither value is
    // undefined; the `if` only tells TypeScript so.
    const a = left[i];
    const b = right[j];
    if (a !== undefined && b !== undefined) {
      if (a <= b) {
        merged.push(a);
        i++;
      } else {
        merged.push(b);
        j++;
      }
    }
  }
  return [...merged, ...left.slice(i), ...right.slice(j)];
}

export function mergeSort(values: readonly number[]): number[] {
  if (values.length <= 1) {
    return [...values];
  }
  const middle = Math.floor(values.length / 2);
  const left = mergeSort(values.slice(0, middle));
  const right = mergeSort(values.slice(middle));
  return mergeSorted(left, right);
}
