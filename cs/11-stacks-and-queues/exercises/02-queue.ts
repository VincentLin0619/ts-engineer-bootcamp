// Exercise 02: a queue that does not shift.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/11
//
// `items` keeps every item ever added, in order. `head` is the position of
// the item at the front of the queue: items before it have already been
// served. Serving moves `head` forward by one instead of moving every
// item, so `dequeue` must not use `shift`. To stay close to how a queue
// works inside, `enqueue` and `dequeue` change the queue passed in.

export type Queue = { items: string[]; head: number };

// An empty queue.
// createQueue() -> { items: [], head: 0 }
export function createQueue(): Queue {
  // TODO: return a new empty queue
  throw new Error("TODO：尚未完成 createQueue");
}

// Add `item` at the back of the queue.
export function enqueue(queue: Queue, item: string): void {
  // TODO: one push
  throw new Error("TODO：尚未完成 enqueue");
}

// Take the item at the front of the queue and return it, or return
// undefined when the queue is empty (head has reached items.length).
// Read the item at `head`, then add 1 to `head`. When the queue is empty,
// leave `head` as it is. Do not use `shift`.
// After enqueue "甲", "乙": dequeue -> "甲", dequeue -> "乙",
// dequeue -> undefined
export function dequeue(queue: Queue): string | undefined {
  // TODO: read items[head], then move head forward
  throw new Error("TODO：尚未完成 dequeue");
}

// How many items are still waiting: items.length - head.
export function queueSize(queue: Queue): number {
  // TODO: one subtraction
  throw new Error("TODO：尚未完成 queueSize");
}

// A drink shop. Each event is either a customer's name (that customer
// joins the back of the line) or "NEXT" (the customer at the front gets a
// drink and leaves; when nobody is waiting, nothing happens). Return the
// names in the order the customers got their drinks. Use the functions
// above.
// serveInOrder(["小美", "阿明", "NEXT", "小華", "NEXT", "NEXT", "NEXT"])
//   -> ["小美", "阿明", "小華"]
export function serveInOrder(events: readonly string[]): string[] {
  // TODO: one queue, one loop
  throw new Error("TODO：尚未完成 serveInOrder");
}
