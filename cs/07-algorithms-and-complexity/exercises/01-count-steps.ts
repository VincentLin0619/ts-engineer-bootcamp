// Exercise 01: count steps.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/07
//
// Algorithms are compared by counting steps, not by timing them. Here a
// step is one run of the innermost loop body: start with `let steps = 0;`
// and make `steps += 1;` the first line inside the innermost loop.

/** An answer together with how many times the innermost loop body ran. */
export type Counted = { answer: number; steps: number };

// O(n). Add up every value with one for...of loop.
// sumAll([3, 5, 2]) -> { answer: 10, steps: 3 }
// sumAll([]) -> { answer: 0, steps: 0 }
export function sumAll(values: readonly number[]): Counted {
  // TODO: one loop, count a step for every value
  throw new Error("TODO：尚未完成 sumAll");
}

// O(n²). Count the pairs of two different positions whose values add up
// to `target`. Use two nested `for` loops: the outer index `i` starts at 0,
// the inner index `j` starts at `i + 1`, so every pair is checked once.
// Values read by index may be undefined: check with `if` before adding.
// countPairsWithSum([1, 4, 2, 3], 5) -> { answer: 2, steps: 6 }
//   (1 + 4 and 2 + 3; the six pairs checked are 1-4, 1-2, 1-3, 4-2, 4-3, 2-3)
// countPairsWithSum([5], 5) -> { answer: 0, steps: 0 }
export function countPairsWithSum(
  values: readonly number[],
  target: number,
): Counted {
  // TODO: two nested loops, count a step in the inner loop
  throw new Error("TODO：尚未完成 countPairsWithSum");
}

// O(log n). Return how many times `n` can be halved before it gets down
// to 1. Use a `while` loop. Each halving is one step and rounds down with
// Math.floor(current / 2).
// countHalvings(8) -> 3      (8 -> 4 -> 2 -> 1)
// countHalvings(10) -> 3     (10 -> 5 -> 2 -> 1)
// countHalvings(1) -> 0
export function countHalvings(n: number): number {
  // TODO: halve until the number is 1, counting the halvings
  throw new Error("TODO：尚未完成 countHalvings");
}
