// Exercise 01: a race condition, step by step.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/18
//
// Two threads, A and B, share one `count` that starts at 0. Each thread
// does `count = count + 1` exactly once, in two steps:
//   step 1 (read):  copy `count` into the thread's own temp
//   step 2 (write): set `count` to that temp + 1
// A schedule is a string of "A" and "B". Each letter is one turn: that
// thread does its next step. `for (const turn of schedule)` gives the
// letters one at a time, the same way `for...of` walks an array.

// Run one schedule and return the final `count`. The schedule has exactly
// two "A" and two "B".
// runSchedule("AABB") -> 2  (A reads 0, A writes 1, B reads 1, B writes 2)
// runSchedule("ABAB") -> 1  (A reads 0, B reads 0, A writes 1, B writes 1)
export function runSchedule(schedule: string): number {
  // TODO: keep count, each thread's temp, and how many steps each has done
  throw new Error("TODO：尚未完成 runSchedule");
}

// Every string made of `a` letters "A" and `b` letters "B", in
// alphabetical order: all strings starting with "A" come before all
// strings starting with "B", and so on letter by letter. Use recursion:
// this function must call itself, and the tests check that.
// Base case: when a and b are both 0, the only string is the empty one,
// so return [""]. Otherwise: if a > 0, put "A" in front of every string
// of interleavings(a - 1, b); then, if b > 0, put "B" in front of every
// string of interleavings(a, b - 1).
// interleavings(1, 1) -> ["AB", "BA"]
// interleavings(2, 0) -> ["AA"]
// interleavings(0, 0) -> [""]
export function interleavings(a: number, b: number): string[] {
  // TODO: base case, then the "A" strings, then the "B" strings
  throw new Error("TODO：尚未完成 interleavings");
}

// Every final `count` that two threads can end up with: run every
// schedule from interleavings(2, 2) through runSchedule, keep each result
// only once, and return them from small to large. The tests check that
// this function uses interleavings and runSchedule.
// Use a Set (CS 10) to remember the results already seen, and push a
// result into the answer array only the first time you see it. An empty
// array needs its type: `const results: number[] = [];`. Sort at the end
// with toSorted((x, y) => x - y).
// possibleResults() -> [1, 2]
export function possibleResults(): number[] {
  // TODO: loop over interleavings(2, 2)
  throw new Error("TODO：尚未完成 possibleResults");
}
