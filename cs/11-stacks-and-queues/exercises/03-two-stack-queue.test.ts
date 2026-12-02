import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { createQueue, dequeue, enqueue } = await loadExercise<
  typeof import("./03-two-stack-queue.ts")
>(import.meta.dir, "03-two-stack-queue");

// A source text check: only stack operations are allowed.
const usesNonStackMethods = (fn: (...args: never[]) => unknown): boolean =>
  /shift|reverse/.test(String(fn));

describe("練習 03：用兩個堆疊做佇列", () => {
  test("createQueue 回傳空的佇列", () => {
    expect(createQueue()).toEqual({ inbox: [], outbox: [], moves: 0 });
  });

  test("enqueue 放進 inbox", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    expect(queue.inbox).toEqual(["甲", "乙"]);
    expect(queue.outbox).toEqual([]);
  });

  test("dequeue 先進先出", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    enqueue(queue, "丙");
    expect(dequeue(queue)).toBe("甲");
    enqueue(queue, "丁");
    expect(dequeue(queue)).toBe("乙");
    expect(dequeue(queue)).toBe("丙");
    expect(dequeue(queue)).toBe("丁");
    expect(dequeue(queue)).toBeUndefined();
  });

  test("dequeue 只在 outbox 空了才搬，每個值只搬一次", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    enqueue(queue, "丙");
    dequeue(queue);
    expect(queue.moves).toBe(3);
    expect(queue.outbox).toEqual(["丙", "乙"]);
    enqueue(queue, "丁");
    dequeue(queue);
    expect(queue.moves).toBe(3);
    dequeue(queue);
    dequeue(queue);
    expect(queue.moves).toBe(4);
  });

  test("dequeue 只用堆疊的操作", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    expect(dequeue(queue)).toBe("甲");
    expect(usesNonStackMethods(dequeue)).toBe(false);
  });
});
