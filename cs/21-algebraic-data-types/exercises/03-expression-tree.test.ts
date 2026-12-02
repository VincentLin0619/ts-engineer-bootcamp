import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Expr } from "./03-expression-tree.ts";

const { evaluate, show, simplify } = await loadExercise<
  typeof import("./03-expression-tree.ts")
>(import.meta.dir, "03-expression-tree");

// Small helpers so the trees below stay readable.
const num = (value: number): Expr => ({ kind: "num", value });
const add = (left: Expr, right: Expr): Expr => ({ kind: "add", left, right });
const mul = (left: Expr, right: Expr): Expr => ({ kind: "mul", left, right });
const neg = (operand: Expr): Expr => ({ kind: "neg", operand });

// (1 + 2) * -3
const example = mul(add(num(1), num(2)), neg(num(3)));

describe("練習 03：運算式樹", () => {
  test("evaluate 算出運算式的值", () => {
    expect(evaluate(example)).toBe(-9);
    expect(evaluate(num(42))).toBe(42);
    expect(evaluate(add(num(2), mul(num(3), num(4))))).toBe(14);
    expect(evaluate(neg(neg(num(5))))).toBe(5);
    expect(evaluate(add(num(0.5), num(2)))).toBe(2.5);
  });

  test("show 把運算式變成文字，每個加法和乘法都有括號", () => {
    expect(show(example)).toBe("((1 + 2) * -3)");
    expect(show(num(7))).toBe("7");
    expect(show(num(2.5))).toBe("2.5");
    expect(show(neg(add(num(1), num(2))))).toBe("-(1 + 2)");
    expect(show(add(num(1), mul(num(2), num(3))))).toBe("(1 + (2 * 3))");
    expect(show(neg(neg(num(4))))).toBe("--4");
  });

  test("simplify 兩邊都是數字時直接算出來，由下往上", () => {
    expect(simplify(add(num(2), num(3)))).toEqual(num(5));
    expect(simplify(mul(add(num(1), num(1)), num(4)))).toEqual(num(8));
    expect(simplify(num(6))).toEqual(num(6));
  });

  test("simplify 的 neg：只化簡裡面，外面的 neg 保留", () => {
    expect(simplify(neg(add(num(2), num(3))))).toEqual(neg(num(5)));
    expect(simplify(neg(num(7)))).toEqual(neg(num(7)));
  });

  test("simplify 處理加 0、乘 1、乘 0，不論數字在哪一邊", () => {
    const x = neg(num(7));
    expect(simplify(add(num(0), x))).toEqual(x);
    expect(simplify(add(x, num(0)))).toEqual(x);
    expect(simplify(mul(x, num(1)))).toEqual(x);
    expect(simplify(mul(num(1), x))).toEqual(x);
    expect(simplify(mul(x, num(0)))).toEqual(num(0));
    expect(simplify(mul(num(0), x))).toEqual(num(0));
  });

  test("simplify 先化簡兩邊，再套用規則", () => {
    const x = neg(num(7));
    // 0 * 5 becomes the number 0 first, then x + 0 becomes x.
    expect(simplify(add(x, mul(num(0), num(5))))).toEqual(x);
    expect(simplify(mul(add(num(0), x), add(num(1), num(0))))).toEqual(x);
    expect(simplify(add(x, num(2)))).toEqual(add(x, num(2)));
    expect(simplify(mul(neg(add(num(1), num(1))), num(3)))).toEqual(
      mul(neg(num(2)), num(3)),
    );
  });

  test("simplify 不改動傳進來的運算式", () => {
    const tree = mul(add(num(0), neg(add(num(1), num(2)))), num(1));
    const before = JSON.stringify(tree);
    expect(simplify(tree)).toEqual(neg(num(3)));
    expect(JSON.stringify(tree)).toBe(before);
  });
});
