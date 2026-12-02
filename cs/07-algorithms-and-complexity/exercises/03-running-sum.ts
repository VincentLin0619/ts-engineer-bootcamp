// Exercise 03: two ways to compute a running sum (LeetCode 1480).
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/07
//
// A running sum turns [1, 2, 3, 4] into [1, 3, 6, 10]: position i holds
// the total of everything from position 0 up to and including position i.
// Both functions return the same `sums`; only `steps` differs.
// Do not change the array passed in.
// A step is one run of the innermost loop body, as in exercise 01.

export type RunningSum = { sums: number[]; steps: number };

// O(n²). For every position i, start a new total at 0 and add up
// positions 0 to i again with an inner `for` loop (j from 0 while j <= i).
// Push that total into `sums`. Count a step in the inner loop.
// Values read by index may be undefined: check with `if` before adding.
// runningSumSlow([1, 2, 3, 4]) -> { sums: [1, 3, 6, 10], steps: 10 }
//   (1 + 2 + 3 + 4 = 10 steps)
// runningSumSlow([]) -> { sums: [], steps: 0 }
export function runningSumSlow(values: readonly number[]): RunningSum {
  // TODO: two nested loops, recompute every total from the start
  throw new Error("TODO：尚未完成 runningSumSlow");
}

// O(n). Keep one total that grows as you go: a single for...of loop adds
// the value to the total, then pushes the total. Count a step per value.
// runningSumFast([1, 2, 3, 4]) -> { sums: [1, 3, 6, 10], steps: 4 }
// runningSumFast([]) -> { sums: [], steps: 0 }
export function runningSumFast(values: readonly number[]): RunningSum {
  // TODO: one loop, reuse the total from the previous position
  throw new Error("TODO：尚未完成 runningSumFast");
}
