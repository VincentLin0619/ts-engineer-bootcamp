// Exercise 03: a recursive sum type, the expression tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/21
//
// An expression is a number, an addition or multiplication of two smaller
// expressions, or the negative of one smaller expression. The type uses
// itself, so the functions call themselves on the smaller parts (CS 08).
// To declare variables inside a `case`, wrap that case in braces, as in the
// Day 05 todo CLI: case "add": { ... }. Otherwise two cases that both
// declare `const left` clash.
// (1 + 2) * -3 is:
// { kind: "mul",
//   left: { kind: "add", left: { kind: "num", value: 1 },
//                        right: { kind: "num", value: 2 } },
//   right: { kind: "neg", operand: { kind: "num", value: 3 } } }

export type Expr =
  | { kind: "num"; value: number }
  | { kind: "add" | "mul"; left: Expr; right: Expr }
  | { kind: "neg"; operand: Expr };

// This function is finished. Call it in the `default` branch of your switch.
export function assertNever(value: never): never {
  throw new Error(`沒有處理到的情況：${JSON.stringify(value)}`);
}

// Work out the value of the expression. Use `switch (expr.kind)` with
// `assertNever` at the end: "num" is its value, "add" adds the values of
// both sides, "mul" multiplies them, and "neg" is minus the value of its
// operand.
// evaluate((1 + 2) * -3) -> -9
export function evaluate(expr: Expr): number {
  // TODO: one case per kind, calling evaluate on the smaller parts
  throw new Error("TODO：尚未完成 evaluate");
}

// Turn the expression into text, with these rules:
//   "num": the number as text, for example "3" or "2.5"
//   "add": "(<left> + <right>)", with one space on each side of "+"
//   "mul": "(<left> * <right>)", with one space on each side of "*"
//   "neg": "-<operand>", with no space
// Every "add" and "mul" gets its own pair of parentheses, even on the
// outside.
// show((1 + 2) * -3) -> "((1 + 2) * -3)"
// show(-(1 + 2)) -> "-(1 + 2)"
export function show(expr: Expr): string {
  // TODO: one case per kind, calling show on the smaller parts
  throw new Error("TODO：尚未完成 show");
}

// Return a simpler expression with the same value. Do not change the
// expression you are given: build new objects where something changes. A
// "num" node may be returned as it is.
// Simplify the smaller parts first, then apply these rules:
//   "num": stays as it is.
//   "neg": simplify its operand and keep the "neg" around it. A "neg" is
//     never turned into a number in this exercise.
//   "add" and "mul": simplify both sides, then check in this order:
//     1. Both sides are "num": return one "num" with the answer.
//     2. "add" with the number 0 (a "num" whose value is 0) on either
//        side: return the other side.
//     3. "mul" with the number 0 on either side: return the number 0.
//     4. "mul" with the number 1 on either side: return the other side.
//     5. Otherwise return the same kind with the two simplified sides.
// The examples are written with show() to keep them short. In them, -7 is
// a "neg" around the number 7, not a "num" whose value is -7.
// simplify(2 + 3) -> 5
// simplify((1 + 1) * 4) -> 8
// simplify(0 + -7) -> -7
// simplify(-7 * 1) -> -7
// simplify(-7 * 0) -> 0
// simplify(-(2 + 3)) -> -5, a "neg" around the number 5
// simplify(-7 + 2) -> (-7 + 2), nothing to simplify
export function simplify(expr: Expr): Expr {
  // TODO: simplify the smaller parts first, then apply the rules
  throw new Error("TODO：尚未完成 simplify");
}
