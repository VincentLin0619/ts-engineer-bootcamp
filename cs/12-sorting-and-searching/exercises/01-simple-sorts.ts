// Exercise 01: selection sort and insertion sort.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/12
//
// Sort from small to large by hand: do not use `sort` or `toSorted`.
// Do not change the array passed in: copy it with [...values] first, or
// build a new array. A value read by index may be undefined: read it into
// a variable first, then check that variable (with `if`, or in the `while`
// condition) before comparing or moving it.

// Selection sort. Work on a copy. For each position i from the first to
// the last: find the position of the smallest value from i to the end,
// then swap that value with the one at i.
// selectionSort([5, 2, 4, 1]) -> [1, 2, 4, 5]
// selectionSort([]) -> []
export function selectionSort(values: readonly number[]): number[] {
  // TODO: a loop for i, an inner loop to find the smallest
  throw new Error("TODO：尚未完成 selectionSort");
}

// Insertion sort, like putting cards into your hand one at a time. Start
// with an empty `hand`. For each value, in order: push it onto the end of
// `hand`, then, while the value just to its left is bigger, copy that
// bigger value one place to the right and step left. Put the new value
// into the place where you stopped.
// insertionSort([5, 2, 4, 1]) -> [1, 2, 4, 5]
// insertionSort([3, 1, 3]) -> [1, 3, 3]
export function insertionSort(values: readonly number[]): number[] {
  // TODO: a loop over the values, a `while` to slide bigger values right
  throw new Error("TODO：尚未完成 insertionSort");
}

// Whether every value is less than or equal to the one after it.
// An empty array and an array with one value count as sorted.
// isSorted([1, 2, 2, 5]) -> true
// isSorted([1, 3, 2]) -> false
export function isSorted(values: readonly number[]): boolean {
  // TODO: compare each value with the next one
  throw new Error("TODO：尚未完成 isSorted");
}
