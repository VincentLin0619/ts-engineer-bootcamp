import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { addressOf, insertAt, removeAt } = await loadExercise<
  typeof import("./01-array-shifts.ts")
>(import.meta.dir, "01-array-shifts");

// A source text check: the point is to move items by hand.
const usesSplice = (fn: (...args: never[]) => unknown): boolean =>
  String(fn).includes("splice");

describe("練習 01：陣列怎麼搬動", () => {
  test("addressOf 算出第幾格的位址", () => {
    expect(addressOf(1000, 3, 8)).toBe(1024);
    expect(addressOf(1000, 0, 8)).toBe(1000);
    expect(addressOf(4096, 10, 4)).toBe(4136);
  });

  test("insertAt 從最後一格開始往右挪，再放進新的值", () => {
    const slots = [10, 20, 30, 40];
    expect(insertAt(slots, 1, 15)).toBe(3);
    expect(slots).toEqual([10, 15, 20, 30, 40]);
  });

  test("insertAt 放在最前面要挪全部，放在最後面不用挪", () => {
    const front = [10, 20, 30, 40];
    expect(insertAt(front, 0, 5)).toBe(4);
    expect(front).toEqual([5, 10, 20, 30, 40]);

    const back = [10, 20, 30, 40];
    expect(insertAt(back, 4, 50)).toBe(0);
    expect(back).toEqual([10, 20, 30, 40, 50]);

    const empty: number[] = [];
    expect(insertAt(empty, 0, 1)).toBe(0);
    expect(empty).toEqual([1]);
  });

  test("removeAt 把後面的值往左挪，再丟掉最後一格", () => {
    const slots = [10, 20, 30, 40];
    expect(removeAt(slots, 1)).toBe(2);
    expect(slots).toEqual([10, 30, 40]);

    const front = [10, 20, 30, 40];
    expect(removeAt(front, 0)).toBe(3);
    expect(front).toEqual([20, 30, 40]);

    const back = [10, 20, 30, 40];
    expect(removeAt(back, 3)).toBe(0);
    expect(back).toEqual([10, 20, 30]);
  });

  test("1000 格的陣列，插在最前面要挪 1000 次", () => {
    const slots = Array(1000).fill(0);
    expect(insertAt(slots, 0, 1)).toBe(1000);
    expect(slots.length).toBe(1001);
    expect(slots[0]).toBe(1);
  });

  test("自己搬，不用 splice", () => {
    const slots = [10, 20];
    expect(insertAt(slots, 0, 5)).toBe(2);
    expect(removeAt(slots, 0)).toBe(2);
    expect(usesSplice(insertAt)).toBe(false);
    expect(usesSplice(removeAt)).toBe(false);
  });
});
