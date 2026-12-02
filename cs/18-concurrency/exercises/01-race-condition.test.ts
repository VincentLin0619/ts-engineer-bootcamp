import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { interleavings, possibleResults, runSchedule } = await loadExercise<
  typeof import("./01-race-condition.ts")
>(import.meta.dir, "01-race-condition");

// Source text checks: interleavings calls itself, and possibleResults is
// built from the other two functions.
const callsItself = (fn: (...args: never[]) => unknown): boolean =>
  String(fn).split(`${fn.name}(`).length - 1 >= 2;
const mentions = (fn: (...args: never[]) => unknown, name: string): boolean =>
  String(fn).includes(`${name}(`);

describe("練習 01：一步一步看競態條件", () => {
  test("runSchedule：一個做完另一個才開始，count 是 2", () => {
    expect(runSchedule("AABB")).toBe(2);
    expect(runSchedule("BBAA")).toBe(2);
  });

  test("runSchedule：兩個都先讀到同一個值，少加一次，count 是 1", () => {
    expect(runSchedule("ABAB")).toBe(1);
    expect(runSchedule("ABBA")).toBe(1);
    expect(runSchedule("BAAB")).toBe(1);
    expect(runSchedule("BABA")).toBe(1);
  });

  test("interleavings 依字母順序列出所有排程", () => {
    expect(interleavings(2, 2)).toEqual([
      "AABB",
      "ABAB",
      "ABBA",
      "BAAB",
      "BABA",
      "BBAA",
    ]);
    expect(interleavings(1, 1)).toEqual(["AB", "BA"]);
    expect(interleavings(3, 1)).toEqual(["AAAB", "AABA", "ABAA", "BAAA"]);
  });

  test("interleavings：只有一種字母，或兩種都沒有", () => {
    expect(interleavings(2, 0)).toEqual(["AA"]);
    expect(interleavings(0, 1)).toEqual(["B"]);
    expect(interleavings(0, 0)).toEqual([""]);
  });

  test("interleavings 的數量：3 個 A 和 3 個 B 有 20 種，4 個和 4 個有 70 種", () => {
    expect(interleavings(3, 3).length).toBe(20);
    expect(interleavings(4, 4).length).toBe(70);
  });

  test("interleavings 有呼叫自己", () => {
    expect(interleavings(1, 1)).toEqual(["AB", "BA"]);
    expect(callsItself(interleavings)).toBe(true);
  });

  test("possibleResults 列出所有可能的結果，不重複、由小到大", () => {
    expect(possibleResults()).toEqual([1, 2]);
    expect(mentions(possibleResults, "interleavings")).toBe(true);
    expect(mentions(possibleResults, "runSchedule")).toBe(true);
  });
});
