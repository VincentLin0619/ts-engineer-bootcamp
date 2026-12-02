import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { factorial, power, repeatText, sumList } = await loadExercise<
  typeof import("./01-recursion-basics.ts")
>(import.meta.dir, "01-recursion-basics");

// The source text of a function, to check it calls itself and has no loop.
const usesRecursion = (fn: (...args: never[]) => unknown): boolean => {
  const source = String(fn);
  const calls = source.split(`${fn.name}(`).length - 1;
  return calls >= 2 && !/\b(for|while)\b/.test(source);
};

describe("練習 01：遞迴的基本功", () => {
  test("factorial 算出階乘", () => {
    expect(factorial(5)).toBe(120);
    expect(factorial(1)).toBe(1);
    expect(factorial(0)).toBe(1);
    expect(factorial(10)).toBe(3628800);
  });

  test("power 算出次方", () => {
    expect(power(2, 10)).toBe(1024);
    expect(power(3, 3)).toBe(27);
    expect(power(7, 0)).toBe(1);
  });

  test("repeatText 把文字重複幾次", () => {
    expect(repeatText("哈", 3)).toBe("哈哈哈");
    expect(repeatText("ab", 2)).toBe("abab");
    expect(repeatText("ab", 0)).toBe("");
  });

  test("sumList 用解構拆開陣列再加總", () => {
    expect(sumList([3, 5, 2])).toBe(10);
    expect(sumList([7])).toBe(7);
    expect(sumList([])).toBe(0);
  });

  test("sumList 不會改動傳進去的陣列", () => {
    const values = [1, 2, 3];
    sumList(values);
    expect(values).toEqual([1, 2, 3]);
  });

  test("每個函式都呼叫自己，而且沒有用 for 或 while", () => {
    expect(usesRecursion(factorial)).toBe(true);
    expect(usesRecursion(power)).toBe(true);
    expect(usesRecursion(repeatText)).toBe(true);
    expect(usesRecursion(sumList)).toBe(true);
  });
});
