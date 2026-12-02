import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { applyTwice, compose, makeMultiplier, pipeline } = await loadExercise<
  typeof import("./02-higher-order-functions.ts")
>(import.meta.dir, "02-higher-order-functions");

const addOne = (value: number): number => value + 1;
const double = (value: number): number => value * 2;

describe("練習 02：高階函式", () => {
  test("applyTwice 把函式套用兩次", () => {
    expect(applyTwice((x) => x + 3, 10)).toBe(16);
    expect(applyTwice((x) => x * x, 3)).toBe(81);
    expect(applyTwice(double, 0)).toBe(0);
  });

  test("compose(f, g) 回傳的函式先做 g，再做 f", () => {
    expect(compose(addOne, double)(5)).toBe(11);
    expect(compose(double, addOne)(5)).toBe(12);
    const addOneThenDouble = compose(double, addOne);
    expect(addOneThenDouble(0)).toBe(2);
    expect(addOneThenDouble(10)).toBe(22);
  });

  test("compose 本身不呼叫 f 和 g，回傳的函式被呼叫時才呼叫", () => {
    let fCalls = 0;
    let gCalls = 0;
    const f = (value: number): number => {
      fCalls = fCalls + 1;
      return value + 1;
    };
    const g = (value: number): number => {
      gCalls = gCalls + 1;
      return value * 2;
    };
    const both = compose(f, g);
    expect(fCalls).toBe(0);
    expect(gCalls).toBe(0);
    expect(both(5)).toBe(11);
    expect(both(6)).toBe(13);
    expect(fCalls).toBe(2);
    expect(gCalls).toBe(2);
  });

  test("makeMultiplier 回傳的函式各自記得自己的倍數", () => {
    const triple = makeMultiplier(3);
    const half = makeMultiplier(0.5);
    expect(triple(7)).toBe(21);
    expect(half(10)).toBe(5);
    expect(triple(-2)).toBe(-6);
    expect(makeMultiplier(0)(99)).toBe(0);
  });

  test("pipeline 依照陣列的順序套用每個函式", () => {
    expect(pipeline(5, [addOne, double])).toBe(12);
    expect(pipeline(5, [double, addOne])).toBe(11);
    expect(pipeline(1, [double, double, double, addOne])).toBe(9);
    expect(pipeline(3, [makeMultiplier(10)])).toBe(30);
  });

  test("pipeline 沒有任何步驟時回傳原本的值", () => {
    expect(pipeline(5, [])).toBe(5);
    expect(pipeline(-1, [])).toBe(-1);
  });
});
