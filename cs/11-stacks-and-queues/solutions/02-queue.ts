// Reference solution for exercise 02: a queue that does not shift.

export type Queue = { items: string[]; head: number };

export function createQueue(): Queue {
  return { items: [], head: 0 };
}

export function enqueue(queue: Queue, item: string): void {
  queue.items.push(item);
}

export function dequeue(queue: Queue): string | undefined {
  const item = queue.items[queue.head];
  if (item === undefined) {
    return undefined;
  }
  queue.head = queue.head + 1;
  return item;
}

export function queueSize(queue: Queue): number {
  return queue.items.length - queue.head;
}

export function serveInOrder(events: readonly string[]): string[] {
  const line = createQueue();
  const served: string[] = [];
  for (const event of events) {
    if (event === "NEXT") {
      const customer = dequeue(line);
      if (customer !== undefined) {
        served.push(customer);
      }
    } else {
      enqueue(line, event);
    }
  }
  return served;
}
