// Exercise 03: merge sort.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/12
//
// Do not use `sort` or `toSorted`, and do not change the arrays passed in.
// `values.slice(start, end)` copies part of an array, like the string
// `slice` from Day 05: [5, 2, 4, 1].slice(0, 2) -> [5, 2]. Leave out
// `end` to copy to the last value: [5, 2, 4, 1].slice(2) -> [4, 1].

// Merge two arrays that are already sorted (small to large) into one new
// sorted array. Keep a position in each array, starting at 0. While both
// still have values left, compare the two values at the positions, push
// the smaller one and move that position on; when they are equal, take
// the one from `left` first. Then push whatever is left in either array.
// A value read by index may be undefined: check with `if` before using it.
// mergeSorted([2, 5], [1, 4]) -> [1, 2, 4, 5]
// mergeSorted([], [3]) -> [3]
export function mergeSorted(
  left: readonly number[],
  right: readonly number[],
): number[] {
  // TODO: two positions, one loop while both have values, then the rest
  throw new Error("TODO：尚未完成 mergeSorted");
}

// Merge sort, with recursion (CS 08). Base case: an array with 0 or 1
// values is already sorted; return a copy of it. Otherwise cut it in half
// at Math.floor(values.length / 2), merge sort each half by calling
// mergeSort, and merge the two sorted halves with mergeSorted.
// mergeSort([5, 2, 4, 1]) -> [1, 2, 4, 5]
// mergeSort([]) -> []
export function mergeSort(values: readonly number[]): number[] {
  // TODO: base case, two recursive calls, one merge
  throw new Error("TODO：尚未完成 mergeSort");
}
