import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { intersectionOf, isAssignable, unionOf } = await loadExercise<
  typeof import("./01-types-as-sets.ts")
>(import.meta.dir, "01-types-as-sets");

const PRIORITY = ["low", "medium", "high"];

describe("練習 01：型別是一份允許的值的名單", () => {
  test("unionOf 合併兩份名單，先 a 的順序，再補上 b 的新值", () => {
    expect(unionOf(["low", "medium"], ["medium", "high"])).toEqual([
      "low",
      "medium",
      "high",
    ]);
    expect(unionOf(["high"], ["low", "high", "medium"])).toEqual([
      "high",
      "low",
      "medium",
    ]);
    expect(unionOf([], ["a", "b"])).toEqual(["a", "b"]);
  });

  test("unionOf 每個值只出現一次，空名單合併還是空的", () => {
    expect(unionOf(["low", "low"], [])).toEqual(["low"]);
    expect(unionOf(["a", "b", "a"], ["b", "c", "c"])).toEqual(["a", "b", "c"]);
    expect(unionOf([], [])).toEqual([]);
  });

  test("intersectionOf 只留兩份名單都有的值，依 a 的順序", () => {
    expect(intersectionOf(["low", "medium"], ["medium", "high"])).toEqual([
      "medium",
    ]);
    expect(intersectionOf(["c", "b", "a"], ["a", "b"])).toEqual(["b", "a"]);
    expect(intersectionOf(PRIORITY, PRIORITY)).toEqual(PRIORITY);
  });

  test("intersectionOf 沒有共同的值是 []（never），重複的值只留一次", () => {
    expect(intersectionOf(["low"], ["high"])).toEqual([]);
    expect(intersectionOf([], ["high"])).toEqual([]);
    expect(intersectionOf(["a", "b", "a"], ["a"])).toEqual(["a"]);
  });

  test("unionOf 與 intersectionOf 不改動傳進來的陣列", () => {
    const a = ["low", "medium"];
    const b = ["medium", "high"];
    expect(unionOf(a, b)).toEqual(["low", "medium", "high"]);
    expect(intersectionOf(a, b)).toEqual(["medium"]);
    expect(a).toEqual(["low", "medium"]);
    expect(b).toEqual(["medium", "high"]);
  });

  test("isAssignable：source 的每個值都在 target 裡才放得進去", () => {
    expect(isAssignable(["high"], PRIORITY)).toBe(true);
    expect(isAssignable(["high", "low"], PRIORITY)).toBe(true);
    expect(isAssignable(PRIORITY, PRIORITY)).toBe(true);
    expect(isAssignable(["low", "urgent"], PRIORITY)).toBe(false);
    expect(isAssignable(PRIORITY, ["high"])).toBe(false);
  });

  test("isAssignable：空的 source（never）放得進任何型別", () => {
    expect(isAssignable([], PRIORITY)).toBe(true);
    expect(isAssignable([], [])).toBe(true);
    expect(isAssignable(["low"], [])).toBe(false);
  });
});
