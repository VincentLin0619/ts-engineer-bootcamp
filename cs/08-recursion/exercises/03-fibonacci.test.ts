import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { countCalls, fibonacci, fibonacciFast } = await loadExercise<
  typeof import("./03-fibonacci.ts")
>(import.meta.dir, "03-fibonacci");

const firstTen = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34];

describe("練習 03：費波那契數列", () => {
  test("fibonacci 照定義用遞迴算", () => {
    expect(firstTen.map((_, n) => fibonacci(n))).toEqual(firstTen);
    expect(fibonacci(20)).toBe(6765);
  });

  test("fibonacci 呼叫自己，沒有用迴圈", () => {
    const source = String(fibonacci);
    expect(source.split("fibonacci(").length - 1).toBeGreaterThanOrEqual(3);
    expect(source).not.toMatch(/\b(for|while)\b/);
  });

  test("countCalls 數出遞迴版總共被呼叫幾次", () => {
    expect(countCalls(0)).toBe(1);
    expect(countCalls(1)).toBe(1);
    expect(countCalls(2)).toBe(3);
    expect(countCalls(4)).toBe(9);
    expect(countCalls(10)).toBe(177);
    expect(countCalls(20)).toBe(21891);
  });

  test("fibonacciFast 用迴圈算，答案和遞迴版相同", () => {
    expect(firstTen.map((_, n) => fibonacciFast(n))).toEqual(firstTen);
    expect(fibonacciFast(20)).toBe(fibonacci(20));
  });

  test("fibonacciFast 算得出遞迴版算不動的位置", () => {
    expect(fibonacciFast(50)).toBe(12586269025);
    expect(fibonacciFast(70)).toBe(190392490709135);
  });
});
