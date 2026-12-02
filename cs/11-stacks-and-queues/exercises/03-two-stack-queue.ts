// Exercise 03: a queue made of two stacks.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/11
//
// Same operations as exercise 02, built a different way. `inbox` and
// `outbox` are both stacks: use only `push`, `pop` and `length` on them
// (no `shift`, `unshift` or `reverse`). `moves` counts how many items
// have been moved from inbox to outbox so far. These functions change the
// queue passed in.

export type TwoStackQueue = {
  inbox: string[];
  outbox: string[];
  moves: number;
};

// An empty queue.
// createQueue() -> { inbox: [], outbox: [], moves: 0 }
export function createQueue(): TwoStackQueue {
  // TODO: return a new empty queue
  throw new Error("TODO：尚未完成 createQueue");
}

// Add `item` at the back of the queue: push it onto `inbox`.
export function enqueue(queue: TwoStackQueue, item: string): void {
  // TODO: one push
  throw new Error("TODO：尚未完成 enqueue");
}

// Take the item at the front of the queue, or undefined when the queue is
// empty. When `outbox` is empty, first pop every item off `inbox` and push
// it onto `outbox` (this turns the order around, so the oldest item ends
// up on top), adding 1 to `moves` for each item moved. Then pop `outbox`.
// enqueue "甲", "乙", "丙"; dequeue -> "甲" (moves is now 3)
// enqueue "丁"; dequeue -> "乙" (moves is still 3)
export function dequeue(queue: TwoStackQueue): string | undefined {
  // TODO: refill outbox only when it is empty, then pop it
  throw new Error("TODO：尚未完成 dequeue");
}
