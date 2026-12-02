import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { countHalvings, countPairsWithSum, sumAll } = await loadExercise<
  typeof import("./01-count-steps.ts")
>(import.meta.dir, "01-count-steps");

describe("練習 01：數步驟", () => {
  test("sumAll 算出總和，每個值算一步", () => {
    expect(sumAll([3, 5, 2])).toEqual({ answer: 10, steps: 3 });
    expect(sumAll([])).toEqual({ answer: 0, steps: 0 });
  });

  test("sumAll 的步驟數和資料量一樣多", () => {
    const thousand = Array(1000).fill(1);
    expect(sumAll(thousand)).toEqual({ answer: 1000, steps: 1000 });
  });

  test("countPairsWithSum 找出加起來等於目標的配對", () => {
    expect(countPairsWithSum([1, 4, 2, 3], 5)).toEqual({
      answer: 2,
      steps: 6,
    });
    expect(countPairsWithSum([5], 5)).toEqual({ answer: 0, steps: 0 });
    expect(countPairsWithSum([], 5)).toEqual({ answer: 0, steps: 0 });
  });

  test("countPairsWithSum 每一對只檢查一次", () => {
    expect(countPairsWithSum([2, 2, 2], 4)).toEqual({ answer: 3, steps: 3 });
    const hundred = Array(100).fill(0);
    expect(countPairsWithSum(hundred, 1)).toEqual({ answer: 0, steps: 4950 });
  });

  test("countHalvings 數出折半幾次會到 1", () => {
    expect(countHalvings(8)).toBe(3);
    expect(countHalvings(10)).toBe(3);
    expect(countHalvings(1)).toBe(0);
    expect(countHalvings(2)).toBe(1);
  });

  test("countHalvings 在資料量很大時也只要幾步", () => {
    expect(countHalvings(1000)).toBe(9);
    expect(countHalvings(1_000_000)).toBe(19);
    expect(countHalvings(1_000_000_000)).toBe(29);
  });
});
