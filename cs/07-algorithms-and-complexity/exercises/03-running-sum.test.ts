import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { runningSumFast, runningSumSlow } = await loadExercise<
  typeof import("./03-running-sum.ts")
>(import.meta.dir, "03-running-sum");

describe("練習 03：兩種累加", () => {
  test("runningSumSlow 每一格都從頭加一次", () => {
    expect(runningSumSlow([1, 2, 3, 4])).toEqual({
      sums: [1, 3, 6, 10],
      steps: 10,
    });
    expect(runningSumSlow([5])).toEqual({ sums: [5], steps: 1 });
    expect(runningSumSlow([])).toEqual({ sums: [], steps: 0 });
  });

  test("runningSumFast 沿用上一格的總和", () => {
    expect(runningSumFast([1, 2, 3, 4])).toEqual({
      sums: [1, 3, 6, 10],
      steps: 4,
    });
    expect(runningSumFast([3, -1, 2])).toEqual({ sums: [3, 2, 4], steps: 3 });
    expect(runningSumFast([])).toEqual({ sums: [], steps: 0 });
  });

  test("100 個值：慢的 5050 步，快的 100 步，答案相同", () => {
    const values = Array(100).fill(1);
    const slow = runningSumSlow(values);
    const fast = runningSumFast(values);
    expect(slow.steps).toBe(5050);
    expect(fast.steps).toBe(100);
    expect(fast.sums).toEqual(slow.sums);
    expect(fast.sums.at(-1)).toBe(100);
  });

  test("不會改動傳進去的陣列", () => {
    const values = [1, 2, 3];
    runningSumSlow(values);
    runningSumFast(values);
    expect(values).toEqual([1, 2, 3]);
  });
});
