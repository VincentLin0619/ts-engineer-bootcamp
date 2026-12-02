import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Operator, SyntaxNode } from "./02-syntax-tree.ts";

const { countNodes, evaluate, toText } = await loadExercise<
  typeof import("./02-syntax-tree.ts")
>(import.meta.dir, "02-syntax-tree");

// Small helpers to build trees by hand.
const num = (value: number): SyntaxNode => ({ kind: "number", value });
const op = (
  kind: Operator,
  left: SyntaxNode,
  right: SyntaxNode,
): SyntaxNode => ({ kind, value: 0, left, right });

// A source text check: evaluate should call itself.
const callsItself = (fn: (...args: never[]) => unknown): boolean =>
  String(fn).split(`${fn.name}(`).length - 1 >= 2;

// 1 + 2 * 3
const sumFirst = op("+", num(1), op("*", num(2), num(3)));
// (1 + 2) * 3
const productFirst = op("*", op("+", num(1), num(2)), num(3));
// 8 - 3 - 2, read from the left: (8 - 3) - 2
const leftFirst = op("-", op("-", num(8), num(3)), num(2));
// 8 - (3 - 2)
const rightFirst = op("-", num(8), op("-", num(3), num(2)));
// An operator node with no right side.
const broken: SyntaxNode = { kind: "+", value: 0, left: num(1) };

describe("練習 02：走過語法樹", () => {
  test("evaluate 數字節點就是它自己的值", () => {
    expect(evaluate(num(42))).toBe(42);
    expect(evaluate(num(0))).toBe(0);
  });

  test("evaluate 先算下面，再算上面", () => {
    expect(evaluate(sumFirst)).toBe(7);
    expect(evaluate(productFirst)).toBe(9);
  });

  test("evaluate 樹的形狀不同，答案就不同", () => {
    expect(evaluate(leftFirst)).toBe(3);
    expect(evaluate(rightFirst)).toBe(7);
  });

  test("evaluate 的除法照 JavaScript 的 /，可以有小數", () => {
    expect(evaluate(op("/", num(7), num(2)))).toBe(3.5);
    expect(evaluate(op("/", op("*", num(6), num(4)), num(8)))).toBe(3);
  });

  test("evaluate 遇到少了 left 或 right 的運算節點，丟出錯誤", () => {
    expect(() => evaluate(broken)).toThrow("語法樹不完整");
    expect(() => evaluate(op("*", num(2), broken))).toThrow("語法樹不完整");
  });

  test("evaluate 用遞迴", () => {
    expect(evaluate(op("+", num(1), num(1)))).toBe(2);
    expect(callsItself(evaluate)).toBe(true);
  });

  test("countNodes 數出樹裡所有的節點", () => {
    expect(countNodes(num(5))).toBe(1);
    expect(countNodes(op("+", num(1), num(2)))).toBe(3);
    expect(countNodes(sumFirst)).toBe(5);
    expect(countNodes(op("*", sumFirst, productFirst))).toBe(11);
  });

  test("countNodes 少了一邊時，只數存在的節點", () => {
    expect(countNodes(broken)).toBe(2);
  });

  test("toText 每個運算都加上自己的括號", () => {
    expect(toText(num(42))).toBe("42");
    expect(toText(op("+", num(1), num(2)))).toBe("(1 + 2)");
    expect(toText(sumFirst)).toBe("(1 + (2 * 3))");
    expect(toText(productFirst)).toBe("((1 + 2) * 3)");
    expect(toText(leftFirst)).toBe("((8 - 3) - 2)");
  });

  test("toText 遇到少了 left 或 right 的運算節點，丟出錯誤", () => {
    expect(() => toText(broken)).toThrow("語法樹不完整");
  });
});
