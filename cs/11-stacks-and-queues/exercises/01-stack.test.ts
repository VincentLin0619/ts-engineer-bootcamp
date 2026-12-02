import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { evaluatePostfix, undoTyping } = await loadExercise<
  typeof import("./01-stack.ts")
>(import.meta.dir, "01-stack");

describe("練習 01：用堆疊解題", () => {
  test("undoTyping 復原最近一次打的字", () => {
    expect(undoTyping(["你好", "，", "世界", "UNDO", "台灣"])).toBe(
      "你好，台灣",
    );
    expect(undoTyping(["a", "b", "c", "UNDO", "UNDO"])).toBe("a");
  });

  test("undoTyping 沒有東西可以復原時，UNDO 什麼都不做", () => {
    expect(undoTyping(["a", "UNDO", "UNDO", "b"])).toBe("b");
    expect(undoTyping(["UNDO"])).toBe("");
    expect(undoTyping([])).toBe("");
  });

  test("evaluatePostfix 算出後序運算式", () => {
    expect(evaluatePostfix("3 4 +")).toBe(7);
    expect(evaluatePostfix("3 4 + 2 *")).toBe(14);
    expect(evaluatePostfix("10 2 8 * + 3 -")).toBe(23);
    expect(evaluatePostfix("5 1 2 + 4 * + 3 -")).toBe(14);
    expect(evaluatePostfix("42")).toBe(42);
  });

  test("evaluatePostfix 先拿出來的是右邊的數字", () => {
    expect(evaluatePostfix("7 2 -")).toBe(5);
    expect(evaluatePostfix("8 2 /")).toBe(4);
  });

  test("evaluatePostfix 運算式不對時丟出錯誤", () => {
    // A valid expression first, so this test fails until the function works.
    expect(evaluatePostfix("1 1 +")).toBe(2);
    expect(() => evaluatePostfix("3 +")).toThrow();
    expect(() => evaluatePostfix("+")).toThrow();
    expect(() => evaluatePostfix("1 2")).toThrow();
    expect(() => evaluatePostfix("1 2 3 +")).toThrow();
  });
});
