import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { allocate, largestFreeBlock, release } = await loadExercise<
  typeof import("./01-allocator.ts")
>(import.meta.dir, "01-allocator");

describe("練習 01：借出記憶體、收回記憶體", () => {
  test("allocate 找第一段夠長的空位，標成占用，回傳開頭位置", () => {
    const cells = [true, false, false, true, false, false, false];
    expect(allocate(cells, 2)).toBe(1);
    expect(cells).toEqual([true, true, true, true, false, false, false]);
    expect(allocate(cells, 1)).toBe(4);
    expect(cells).toEqual([true, true, true, true, true, false, false]);
  });

  test("allocate 跳過太短的空位，用後面第一段夠長的", () => {
    const cells = [false, true, false, false, true, false, false, false];
    expect(allocate(cells, 3)).toBe(5);
    expect(cells).toEqual([false, true, false, false, true, true, true, true]);
  });

  test("allocate 從空的記憶體依序借出", () => {
    const cells = [false, false, false, false, false];
    expect(allocate(cells, 2)).toBe(0);
    expect(allocate(cells, 2)).toBe(2);
    expect(allocate(cells, 1)).toBe(4);
    expect(cells).toEqual([true, true, true, true, true]);
  });

  test("allocate 找不到夠長的空位時回傳 -1，記憶體不變", () => {
    const cells = [true, false, false, true, false, false, false];
    expect(allocate(cells, 4)).toBe(-1);
    expect(cells).toEqual([true, false, false, true, false, false, false]);
    const full = [true, true];
    expect(allocate(full, 1)).toBe(-1);
    expect(full).toEqual([true, true]);
    const empty: boolean[] = [];
    expect(allocate(empty, 1)).toBe(-1);
    expect(empty).toEqual([]);
    expect(allocate(cells, 3)).toBe(4);
    expect(cells).toEqual([true, false, false, true, true, true, true]);
  });

  test("release 把那一段標回空的", () => {
    const cells = [true, true, true, false];
    release(cells, 0, 2);
    expect(cells).toEqual([false, false, true, false]);
    release(cells, 2, 1);
    expect(cells).toEqual([false, false, false, false]);
  });

  test("release 遇到已經是空的格子：丟出重複釋放的錯誤，記憶體不變", () => {
    const cells = [true, true, true, false];
    release(cells, 0, 1);
    expect(cells).toEqual([false, true, true, false]);
    expect(() => release(cells, 1, 3)).toThrow("重複釋放：位置 3 已經是空的");
    expect(cells).toEqual([false, true, true, false]);
    expect(() => release(cells, 0, 2)).toThrow("重複釋放：位置 0 已經是空的");
    expect(cells).toEqual([false, true, true, false]);
  });

  test("largestFreeBlock 回傳最長的一段連續空位", () => {
    expect(largestFreeBlock([false, true, false, false, true, false])).toBe(2);
    expect(largestFreeBlock([false, false, false])).toBe(3);
    expect(largestFreeBlock([true, false, false, false])).toBe(3);
    expect(largestFreeBlock([true, true])).toBe(0);
    expect(largestFreeBlock([])).toBe(0);
  });

  test("碎片化：總空位夠，卻因為不連續而借不到", () => {
    const cells = [false, false, false, false, false, false, false, false];
    expect(allocate(cells, 2)).toBe(0);
    expect(allocate(cells, 2)).toBe(2);
    expect(allocate(cells, 2)).toBe(4);
    expect(allocate(cells, 2)).toBe(6);
    release(cells, 0, 2);
    release(cells, 4, 2);
    expect(cells.filter((cell) => !cell).length).toBe(4);
    expect(largestFreeBlock(cells)).toBe(2);
    expect(allocate(cells, 3)).toBe(-1);
    expect(allocate(cells, 2)).toBe(0);
  });
});
