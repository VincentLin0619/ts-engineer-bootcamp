import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { createTable, getEntry, grow, setEntry } = await loadExercise<
  typeof import("./03-my-hash-table.ts")
>(import.meta.dir, "03-my-hash-table");

describe("練習 03：自己做一個雜湊表", () => {
  test("createTable 做出空的格子，size 是 0", () => {
    expect(createTable(3)).toEqual({ buckets: [[], [], []], size: 0 });
    expect(createTable(1)).toEqual({ buckets: [[]], size: 0 });
  });

  test("setEntry 放進 hashText 算出的那一格", () => {
    const table = createTable(4);
    setEntry(table, "milk", 3); // 429 % 4 = 1
    setEntry(table, "eggs", 12); // 422 % 4 = 2
    expect(table.buckets).toEqual([
      [],
      [{ key: "milk", value: 3 }],
      [{ key: "eggs", value: 12 }],
      [],
    ]);
    expect(table.size).toBe(2);
  });

  test("setEntry 碰撞時排在同一格的後面", () => {
    const table = createTable(4);
    setEntry(table, "eggs", 12); // 422 % 4 = 2
    setEntry(table, "tea", 8); // 314 % 4 = 2
    expect(table.buckets[2]).toEqual([
      { key: "eggs", value: 12 },
      { key: "tea", value: 8 },
    ]);
    expect(table.size).toBe(2);
  });

  test("setEntry 同一個 key 再放一次，只改 value，size 不變", () => {
    const table = createTable(4);
    setEntry(table, "milk", 3);
    setEntry(table, "milk", 5);
    expect(table.buckets[1]).toEqual([{ key: "milk", value: 5 }]);
    expect(table.size).toBe(1);
  });

  test("getEntry 只在那一格裡比對 key", () => {
    const table = createTable(4);
    setEntry(table, "eggs", 12);
    setEntry(table, "tea", 8);
    setEntry(table, "milk", 3);
    expect(getEntry(table, "tea")).toBe(8);
    expect(getEntry(table, "eggs")).toBe(12);
    expect(getEntry(table, "milk")).toBe(3);
    expect(getEntry(table, "bread")).toBeUndefined();
    expect(getEntry(createTable(4), "milk")).toBeUndefined();
  });

  test("grow 換成兩倍的格子，每個 key 重新算格子", () => {
    const table = createTable(4);
    setEntry(table, "milk", 3);
    setEntry(table, "eggs", 12);
    setEntry(table, "tea", 8);
    setEntry(table, "bread", 1);
    const bigger = grow(table);
    expect(bigger.buckets.length).toBe(8);
    expect(bigger.size).toBe(4);
    expect(bigger.buckets[5]).toEqual([{ key: "milk", value: 3 }]); // 429 % 8
    expect(bigger.buckets[2]).toEqual([{ key: "tea", value: 8 }]); // 314 % 8
    expect(bigger.buckets[6]).toEqual([
      { key: "eggs", value: 12 },
      { key: "bread", value: 1 },
    ]); // 422 % 8 and 510 % 8
    expect(getEntry(bigger, "bread")).toBe(1);
  });

  test("grow 不改動原本的雜湊表", () => {
    const table = createTable(2);
    setEntry(table, "milk", 3);
    const bigger = grow(table);
    setEntry(bigger, "milk", 99);
    expect(table.buckets.length).toBe(2);
    expect(getEntry(table, "milk")).toBe(3);
    expect(table.size).toBe(1);
  });
});
