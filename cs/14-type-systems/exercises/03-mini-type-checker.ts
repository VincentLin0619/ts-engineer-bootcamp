// Exercise 03 (extra practice): a tiny type checker.
//
// Replace the `throw new Error(...)` line inside typeOf with your own
// code, then run: bun test cs/14
//
// A program here is a syntax tree (CS 13) made of Expr nodes. typeOf
// works out the type of a node without running the program, the way
// `bun check` does.

export type BasicType = "number" | "string" | "boolean";

// "number", "string" and "boolean" nodes hold a value and have no
// children. "add", "equals" and "if" nodes have children in `args`.
export type Expr = {
  kind: "number" | "string" | "boolean" | "add" | "equals" | "if";
  value?: number | string | boolean;
  args?: Expr[];
};

// Already written for you: gives the child of `expr` at position `index`
// (0 is the first child). Use it instead of reading expr.args yourself.
// When that child is not there it throws
// "語法錯誤：<kind> 缺少第 <index + 1> 個子節點",
// for example "語法錯誤：add 缺少第 2 個子節點".
export function argAt(expr: Expr, index: number): Expr {
  const args = expr.args;
  if (args !== undefined) {
    const child = args[index];
    if (child !== undefined) {
      return child;
    }
  }
  throw new Error(`語法錯誤：${expr.kind} 缺少第 ${index + 1} 個子節點`);
}

// The type of `expr`, by these rules:
// - "number", "string", "boolean": the type is the kind itself. Do not
//   look at `value`.
// - "add" (2 children): two numbers give "number", two strings give
//   "string". Anything else throws
//   "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 <left> 和 <right>".
// - "equals" (2 children): the two sides must have the same type, and
//   the answer is "boolean". Otherwise it throws
//   "型別錯誤：equals 的兩邊型別必須相同，拿到 <left> 和 <right>".
// - "if" (3 children: condition, then, else): the condition must be
//   "boolean", otherwise it throws
//   "型別錯誤：if 的條件必須是 boolean，拿到 <type>".
//   The two branches must have the same type, and that type is the
//   answer. Otherwise it throws
//   "型別錯誤：if 的兩個分支型別必須相同，拿到 <then> 和 <else>".
// Use a `switch` on expr.kind in which every case returns or throws (with
// a chain of `if`s instead, the missing return or throw at the end makes
// `bun check` report TS2366). Wrap the body of each case in { }, for
// example case "add": { ... }, so that each case can declare its own
// `left` and `right`; Day 05's examples/05-todo-cli.ts does the same.
// Work out the type of each child with typeOf itself (recursion, CS 08),
// so an error inside a child is thrown as it is. For "if", check the
// condition before the branches.
// typeOf({ kind: "add", args: [{ kind: "number", value: 1 },
//                              { kind: "number", value: 2 }] }) -> "number"
// typeOf({ kind: "add", args: [{ kind: "number", value: 1 },
//                              { kind: "boolean", value: true }] })
//   -> throws "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 number 和 boolean"
export function typeOf(expr: Expr): BasicType {
  // TODO: a switch on expr.kind, using argAt and typeOf for the children
  throw new Error("TODO：尚未完成 typeOf");
}
