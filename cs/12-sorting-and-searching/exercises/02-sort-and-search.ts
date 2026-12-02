// Exercise 02: sorting with toSorted, and binary search.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/12
//
// toSorted returns a new sorted array and leaves the old one alone. It
// takes a compare function (a, b) => number: a negative result puts `a`
// first, a positive result puts `b` first, and 0 keeps their old order.

export type Student = { name: string; score: number };

// The numbers from small to large, in a new array. Careful: toSorted()
// without a compare function sorts the numbers as text, so 10 would come
// before 9.
// sortNumbers([10, 9, 100, 1]) -> [1, 9, 10, 100]
export function sortNumbers(values: readonly number[]): number[] {
  // TODO: toSorted with a compare function
  throw new Error("TODO：尚未完成 sortNumbers");
}

// The students from the highest score to the lowest, in a new array.
// Students with the same score keep the order they had in `students`
// (toSorted is stable, so a compare function that gives 0 for equal
// scores does this for you).
// rankStudents([{ name: "小美", score: 80 }, { name: "阿明", score: 95 },
//               { name: "小華", score: 80 }])
//   -> 阿明 95, 小美 80, 小華 80
export function rankStudents(students: readonly Student[]): Student[] {
  // TODO: toSorted with a compare function on score
  throw new Error("TODO：尚未完成 rankStudents");
}

// Binary search for the first position in `sorted` (small to large)
// whose value is greater than or equal to `target`. That is where
// `target` would go to keep the array sorted. When every value is
// smaller, the answer is sorted.length.
// Keep a range from `left` = 0 to `right` = sorted.length (right itself
// is not part of the range). While left < right: add 1 to `looks`, read
// the middle value at Math.floor((left + right) / 2); if it is smaller
// than target, the answer is to its right (left = middle + 1), otherwise
// the answer is the middle or to its left (right = middle). At the end
// left and right meet at the answer. The middle value read by index may be
// undefined: check it with `if` before comparing it.
// Return the answer as `index`, and how many middle values you read as
// `looks`. For 1000 values, `looks` is at most 10.
// findInsertPosition([10, 20, 20, 30], 20) -> index 1
// findInsertPosition([10, 20, 20, 30], 25) -> index 3
// findInsertPosition([10, 20, 20, 30], 99) -> index 4
// findInsertPosition([], 5) -> { index: 0, looks: 0 }
export function findInsertPosition(
  sorted: readonly number[],
  target: number,
): { index: number; looks: number } {
  // TODO: shrink the range by half on every look
  throw new Error("TODO：尚未完成 findInsertPosition");
}
