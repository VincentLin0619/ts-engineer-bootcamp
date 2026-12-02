import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { createQueue, dequeue, enqueue, queueSize, serveInOrder } =
  await loadExercise<typeof import("./02-queue.ts")>(
    import.meta.dir,
    "02-queue",
  );

describe("練習 02：不用 shift 的佇列", () => {
  test("createQueue 回傳空的佇列", () => {
    expect(createQueue()).toEqual({ items: [], head: 0 });
  });

  test("enqueue 排到最後面", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    expect(queue).toEqual({ items: ["甲", "乙"], head: 0 });
  });

  test("dequeue 先進先出，隊頭往後移一格", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    expect(dequeue(queue)).toBe("甲");
    expect(queue.head).toBe(1);
    expect(dequeue(queue)).toBe("乙");
    expect(dequeue(queue)).toBeUndefined();
    expect(queue.head).toBe(2);
  });

  test("dequeue 只移動隊頭，不用 shift", () => {
    const queue = createQueue();
    enqueue(queue, "甲");
    expect(dequeue(queue)).toBe("甲");
    expect(queue.items).toEqual(["甲"]);
    expect(String(dequeue)).not.toContain("shift");
  });

  test("queueSize 數出還在等的人", () => {
    const queue = createQueue();
    expect(queueSize(queue)).toBe(0);
    enqueue(queue, "甲");
    enqueue(queue, "乙");
    enqueue(queue, "丙");
    dequeue(queue);
    expect(queueSize(queue)).toBe(2);
  });

  test("serveInOrder 依排隊的順序出餐", () => {
    expect(
      serveInOrder(["小美", "阿明", "NEXT", "小華", "NEXT", "NEXT", "NEXT"]),
    ).toEqual(["小美", "阿明", "小華"]);
    expect(serveInOrder(["NEXT", "小美"])).toEqual([]);
    expect(serveInOrder([])).toEqual([]);
  });
});
