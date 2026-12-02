// Reference solution for exercise 02: the same two threads, now with a lock.

export type LockResult = { count: number; waits: number };

// What one thread remembers: its name, how many steps it has done (0 to 4)
// and its own temp.
type ThreadState = { name: string; steps: number; temp: number };

export function runWithLock(schedule: string): LockResult {
  let count = 0;
  let waits = 0;
  let holder = ""; // who holds the lock; "" means the lock is free
  const a: ThreadState = { name: "A", steps: 0, temp: 0 };
  const b: ThreadState = { name: "B", steps: 0, temp: 0 };
  for (const turn of schedule) {
    const thread = turn === "A" ? a : b;
    switch (thread.steps) {
      case 0:
        if (holder === "") {
          holder = thread.name;
          thread.steps++;
        } else {
          waits++;
        }
        break;
      case 1:
        thread.temp = count;
        thread.steps++;
        break;
      case 2:
        count = thread.temp + 1;
        thread.steps++;
        break;
      case 3:
        holder = "";
        thread.steps++;
        break;
      default:
        // All four steps are done: nothing happens.
        break;
    }
  }
  return { count, waits };
}
