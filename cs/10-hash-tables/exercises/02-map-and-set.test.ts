import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Todo } from "./02-map-and-set.ts";

const { countWords, firstRepeated, indexById, titlesOf } = await loadExercise<
  typeof import("./02-map-and-set.ts")
>(import.meta.dir, "02-map-and-set");

const todos: Todo[] = [
  { id: 7, title: "買牛奶", done: false, priority: "high" },
  { id: 3, title: "寫作業", done: true, priority: "medium" },
  { id: 12, title: "繳電話費", done: false, priority: "low" },
];

describe("練習 02：Map 與 Set", () => {
  test("countWords 數出每個字出現幾次", () => {
    expect(countWords(["tea", "milk", "tea"])).toEqual(
      new Map([
        ["tea", 2],
        ["milk", 1],
      ]),
    );
    expect(countWords(["珍奶", "珍奶", "珍奶"])).toEqual(
      new Map([["珍奶", 3]]),
    );
    expect(countWords([]).size).toBe(0);
  });

  test("firstRepeated 回傳第一個「第二次出現」的值", () => {
    expect(firstRepeated(["b", "a", "c", "a", "b"])).toBe("a");
    expect(firstRepeated(["x", "x"])).toBe("x");
  });

  test("firstRepeated 全都不一樣時回傳 undefined", () => {
    expect(firstRepeated(["a", "b", "c"])).toBeUndefined();
    expect(firstRepeated([])).toBeUndefined();
  });

  test("firstRepeated 用 Set 記住看過的值", () => {
    expect(firstRepeated(["a", "a"])).toBe("a");
    expect(String(firstRepeated)).toContain("Set");
  });

  test("indexById 用 id 當 key，value 是同一個 todo 物件", () => {
    const index = indexById(todos);
    expect(index.size).toBe(3);
    expect(index.get(3)).toBe(todos[1]);
    expect(index.get(12)?.title).toBe("繳電話費");
    expect(index.get(99)).toBeUndefined();
    expect(indexById([]).size).toBe(0);
  });

  test("titlesOf 依 ids 的順序取出標題，找不到的跳過", () => {
    const index = indexById(todos);
    expect(titlesOf(index, [3, 99, 7])).toEqual(["寫作業", "買牛奶"]);
    expect(titlesOf(index, [12])).toEqual(["繳電話費"]);
    expect(titlesOf(index, [])).toEqual([]);
    expect(titlesOf(new Map(), [1, 2])).toEqual([]);
  });
});
