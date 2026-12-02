import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { insertionSort, isSorted, selectionSort } = await loadExercise<
  typeof import("./01-simple-sorts.ts")
>(import.meta.dir, "01-simple-sorts");

// A source text check: the point is to sort by hand.
const usesBuiltInSort = (fn: (...args: never[]) => unknown): boolean =>
  /\.sort\(|toSorted/.test(String(fn));

const cases: [number[], number[]][] = [
  [
    [5, 2, 4, 1],
    [1, 2, 4, 5],
  ],
  [
    [3, 1, 3, 2],
    [1, 2, 3, 3],
  ],
  [
    [10, 9, 100, 1],
    [1, 9, 10, 100],
  ],
  [
    [-2, 7, 0, -5],
    [-5, -2, 0, 7],
  ],
  [
    [1, 2, 3],
    [1, 2, 3],
  ],
  [
    [6, 5, 4, 3, 2, 1],
    [1, 2, 3, 4, 5, 6],
  ],
  [[42], [42]],
  [[], []],
];

describe("練習 01：選擇排序與插入排序", () => {
  test("selectionSort 由小排到大", () => {
    for (const [input, expected] of cases) {
      expect(selectionSort(input)).toEqual(expected);
    }
  });

  test("insertionSort 由小排到大", () => {
    for (const [input, expected] of cases) {
      expect(insertionSort(input)).toEqual(expected);
    }
  });

  test("兩種排序都不改動傳進來的陣列", () => {
    const original = [5, 2, 4, 1];
    selectionSort(original);
    insertionSort(original);
    expect(original).toEqual([5, 2, 4, 1]);
  });

  test("兩種排序都自己排，不用 sort 或 toSorted", () => {
    expect(selectionSort([2, 1])).toEqual([1, 2]);
    expect(insertionSort([2, 1])).toEqual([1, 2]);
    expect(usesBuiltInSort(selectionSort)).toBe(false);
    expect(usesBuiltInSort(insertionSort)).toBe(false);
  });

  test("isSorted 檢查每個值都不大於下一個", () => {
    expect(isSorted([1, 2, 2, 5])).toBe(true);
    expect(isSorted([1, 3, 2])).toBe(false);
    expect(isSorted([2, 1])).toBe(false);
    expect(isSorted([7])).toBe(true);
    expect(isSorted([])).toBe(true);
  });
});
