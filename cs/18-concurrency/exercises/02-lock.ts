// Exercise 02: the same two threads, now with a lock.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/18
//
// Threads A and B share one `count` that starts at 0, and one lock that
// starts free. Each thread does four steps, in this order:
//   step 1 (lock):   take the lock
//   step 2 (read):   copy `count` into the thread's own temp
//   step 3 (write):  set `count` to that temp + 1
//   step 4 (unlock): give the lock back, so it is free again
// A schedule is a string of "A" and "B", of any length. Each letter is
// one turn for that thread. On its turn, a thread looks at its next step:
//   - lock, and the lock is free: it takes the lock and moves on.
//   - lock, but the other thread holds the lock: it waits. It does not
//     move on, and `waits` goes up by 1.
//   - read, write or unlock: it does that step and moves on.
//   - it has already done all four steps: nothing happens, and `waits`
//     does not change.
// When the schedule runs out, stop, even if a thread is not done yet,
// and return the `count` and `waits` at that moment. An empty schedule
// gives { count: 0, waits: 0 }.

export type LockResult = { count: number; waits: number };

// Run one schedule with the lock and return { count, waits }.
// runWithLock("AAAABBBB") -> { count: 2, waits: 0 }
// runWithLock("ABAAABBBAB") -> { count: 2, waits: 1 }
//   (B's first turn finds the lock with A, so B waits; the second-to-last
//   turn is A's, but A is done, so nothing happens)
// runWithLock("ABAB") -> { count: 0, waits: 2 }  (B never gets the lock)
// runWithLock("") -> { count: 0, waits: 0 }
export function runWithLock(schedule: string): LockResult {
  // TODO: keep count, waits, who holds the lock, and for each thread its
  // temp and how many steps it has done (0 to 4). A `switch` on the
  // number of steps done is one way to pick the next step.
  throw new Error("TODO：尚未完成 runWithLock");
}
