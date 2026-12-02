// Exercise 03 (optional): find a deadlock, and check the lock order.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/18
//
// Two strings can be compared with `<`, like words in a dictionary, from
// the first letter on: "A" < "B" and "board" < "knife" are both true.
// Arrays have `indexOf` too, the same as Day 05's string `indexOf`:
// ["A", "B", "C"].indexOf("B") is 1, and it is -1 when not found.
// A value read by index, and a value from a Map's `get`, may be
// undefined: read it into a variable and check it with `if` (or in the
// `while` condition) before using it. A variable that may hold undefined
// needs that in its type, for example `let current: string | undefined`.

// "`thread` is waiting for a lock that `waitsFor` is holding."
export type Wait = { thread: string; waitsFor: string };

// Find the waiting cycle (the deadlock) and return the threads on it.
// Each thread appears at most once as `thread` in `waits` (a thread waits
// for only one other thread), and there is at most one cycle.
// Start the answer at the alphabetically smallest thread on the cycle,
// then list the thread it waits for, then the one that thread waits for,
// and so on, until just before you come back to the start. A thread that
// waits for itself is a cycle with only itself in it. Threads that wait
// but are not on the cycle are not in the answer. No cycle: return [].
// Hint: put the waits into a Map (CS 10) from thread to waitsFor. From
// each thread in `waits`, keep following the Map and push each thread you
// pass onto a path array, until the Map has nothing for that thread (no
// cycle from here) or you reach a thread already on the path (the cycle
// starts at that thread's position in the path).
// findDeadlock([
//   { thread: "C", waitsFor: "A" },
//   { thread: "A", waitsFor: "B" },
//   { thread: "B", waitsFor: "C" },
// ]) -> ["A", "B", "C"]
// findDeadlock([{ thread: "A", waitsFor: "B" }]) -> []
export function findDeadlock(waits: readonly Wait[]): string[] {
  // TODO: build the Map, then follow it from each thread
  throw new Error("TODO：尚未完成 findDeadlock");
}

// The locks one thread takes, in the order it takes them.
export type LockPlan = { thread: string; locks: readonly string[] };

// Whether every thread takes its locks in alphabetical order: in every
// plan, each lock must come strictly after the one before it (`<`). Then
// no two threads can each hold the lock the other one wants. Taking the
// same lock twice in one plan breaks the rule (the thread would wait for
// itself). A plan with zero or one lock is fine, and so is an empty list
// of plans.
// isSafeOrder([
//   { thread: "A", locks: ["board", "knife"] },
//   { thread: "B", locks: ["board", "knife"] },
// ]) -> true
// isSafeOrder([
//   { thread: "A", locks: ["board", "knife"] },
//   { thread: "B", locks: ["knife", "board"] },
// ]) -> false
export function isSafeOrder(plans: readonly LockPlan[]): boolean {
  // TODO: compare each lock with the one before it, in every plan
  throw new Error("TODO：尚未完成 isSafeOrder");
}
