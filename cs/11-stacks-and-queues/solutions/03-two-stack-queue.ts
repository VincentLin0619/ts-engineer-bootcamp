// Reference solution for exercise 03: a queue made of two stacks.

export type TwoStackQueue = {
  inbox: string[];
  outbox: string[];
  moves: number;
};

export function createQueue(): TwoStackQueue {
  return { inbox: [], outbox: [], moves: 0 };
}

export function enqueue(queue: TwoStackQueue, item: string): void {
  queue.inbox.push(item);
}

export function dequeue(queue: TwoStackQueue): string | undefined {
  if (queue.outbox.length === 0) {
    let item = queue.inbox.pop();
    while (item !== undefined) {
      queue.outbox.push(item);
      queue.moves = queue.moves + 1;
      item = queue.inbox.pop();
    }
  }
  return queue.outbox.pop();
}
