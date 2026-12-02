import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { mergeSort, mergeSorted } = await loadExercise<
  typeof import("./03-merge-sort.ts")
>(import.meta.dir, "03-merge-sort");

// Source text checks: sort by hand, and let mergeSort call itself.
const usesBuiltInSort = (fn: (...args: never[]) => unknown): boolean =>
  /\.sort\(|toSorted/.test(String(fn));
const callsItself = (fn: (...args: never[]) => unknown): boolean =>
  String(fn).split(`${fn.name}(`).length - 1 >= 2;

describe("練習 03：合併排序", () => {
  test("mergeSorted 把兩個排好的陣列合成一個", () => {
    expect(mergeSorted([2, 5], [1, 4])).toEqual([1, 2, 4, 5]);
    expect(mergeSorted([1, 2, 3], [4, 5])).toEqual([1, 2, 3, 4, 5]);
    expect(mergeSorted([4, 5], [1, 2, 3])).toEqual([1, 2, 3, 4, 5]);
    expect(mergeSorted([1, 3], [1, 2])).toEqual([1, 1, 2, 3]);
  });

  test("mergeSorted 有一邊是空的", () => {
    expect(mergeSorted([], [3])).toEqual([3]);
    expect(mergeSorted([3], [])).toEqual([3]);
    expect(mergeSorted([], [])).toEqual([]);
  });

  test("mergeSorted 不改動傳進來的陣列", () => {
    const left = [2, 5];
    const right = [1, 4];
    mergeSorted(left, right);
    expect(left).toEqual([2, 5]);
    expect(right).toEqual([1, 4]);
  });

  test("mergeSort 由小排到大", () => {
    expect(mergeSort([5, 2, 4, 1])).toEqual([1, 2, 4, 5]);
    expect(mergeSort([38, 27, 43, 3, 9, 82, 10])).toEqual([
      3, 9, 10, 27, 38, 43, 82,
    ]);
    expect(mergeSort([3, 1, 3, 2])).toEqual([1, 2, 3, 3]);
    expect(mergeSort([10, 9, 100, 1])).toEqual([1, 9, 10, 100]);
    expect(mergeSort([7])).toEqual([7]);
    expect(mergeSort([])).toEqual([]);
  });

  test("mergeSort 不改動傳進來的陣列，回傳的是新陣列", () => {
    const original = [5, 2, 4, 1];
    mergeSort(original);
    expect(original).toEqual([5, 2, 4, 1]);
    const single = [7];
    expect(mergeSort(single)).not.toBe(single);
  });

  test("mergeSort 用遞迴，自己排，不用 sort 或 toSorted", () => {
    expect(mergeSort([2, 1])).toEqual([1, 2]);
    expect(callsItself(mergeSort)).toBe(true);
    expect(usesBuiltInSort(mergeSort)).toBe(false);
    expect(usesBuiltInSort(mergeSorted)).toBe(false);
  });
});
