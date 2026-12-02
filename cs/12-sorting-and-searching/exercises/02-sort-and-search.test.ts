import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Student } from "./02-sort-and-search.ts";

const { findInsertPosition, rankStudents, sortNumbers } = await loadExercise<
  typeof import("./02-sort-and-search.ts")
>(import.meta.dir, "02-sort-and-search");

describe("練習 02：用 toSorted 排序，用二分搜尋找位置", () => {
  test("sortNumbers 照數字大小排，不是照文字", () => {
    expect(sortNumbers([10, 9, 100, 1])).toEqual([1, 9, 10, 100]);
    expect(sortNumbers([-3, 20, 3])).toEqual([-3, 3, 20]);
    expect(sortNumbers([])).toEqual([]);
  });

  test("sortNumbers 不改動傳進來的陣列", () => {
    const original = [3, 1, 2];
    expect(sortNumbers(original)).toEqual([1, 2, 3]);
    expect(original).toEqual([3, 1, 2]);
  });

  test("rankStudents 分數由高到低，同分保持原本的順序", () => {
    const students: Student[] = [
      { name: "小美", score: 80 },
      { name: "阿明", score: 95 },
      { name: "小華", score: 80 },
      { name: "阿傑", score: 60 },
      { name: "小芳", score: 95 },
    ];
    expect(rankStudents(students).map((student) => student.name)).toEqual([
      "阿明",
      "小芳",
      "小美",
      "小華",
      "阿傑",
    ]);
    expect(students[0]?.name).toBe("小美");
    expect(rankStudents([])).toEqual([]);
  });

  test("findInsertPosition 找出第一個大於或等於 target 的位置", () => {
    const sorted = [10, 20, 20, 30, 40];
    expect(findInsertPosition(sorted, 20).index).toBe(1);
    expect(findInsertPosition(sorted, 25).index).toBe(3);
    expect(findInsertPosition(sorted, 10).index).toBe(0);
    expect(findInsertPosition(sorted, 5).index).toBe(0);
    expect(findInsertPosition(sorted, 40).index).toBe(4);
    expect(findInsertPosition(sorted, 50).index).toBe(5);
  });

  test("findInsertPosition 空陣列回傳位置 0，一次都不用看", () => {
    expect(findInsertPosition([], 5)).toEqual({ index: 0, looks: 0 });
  });

  test("findInsertPosition 每看一次砍掉一半：1000 個值最多看 10 次", () => {
    const evens: number[] = [];
    for (let i = 0; i < 1000; i++) {
      evens.push(i * 2);
    }
    for (const target of [-1, 0, 1, 777, 998, 1998, 1999, 5000]) {
      const { index, looks } = findInsertPosition(evens, target);
      expect(index).toBe(Math.min(1000, Math.max(0, Math.ceil(target / 2))));
      expect(looks).toBeGreaterThan(0);
      expect(looks).toBeLessThanOrEqual(10);
    }
  });
});
