// Exercise 02: walking a syntax tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/13
//
// Every node in the tree uses the same object type:
// - a number node has kind "number", its number in `value`, and no
//   `left` or `right`;
// - an operator node has kind "+", "-", "*" or "/", `value` 0, and the two
//   smaller trees it works on in `left` and `right`.
// `left` and `right` are optional, so their type includes undefined:
// check them with `if (node.left !== undefined)` before using them.
// An operator node that is missing `left` or `right` is broken: evaluate
// and toText throw an Error with the message `語法樹不完整` for it.
//
// 1 + 2 * 3 is this tree:
//   { kind: "+", value: 0,
//     left: { kind: "number", value: 1 },
//     right: { kind: "*", value: 0,
//              left: { kind: "number", value: 2 },
//              right: { kind: "number", value: 3 } } }

export type Operator = "+" | "-" | "*" | "/";

export type SyntaxNode = {
  kind: "number" | Operator;
  value: number;
  left?: SyntaxNode;
  right?: SyntaxNode;
};

// The answer the tree stands for. Use recursion (CS 08): a number node is
// its own value (the base case); an operator node first evaluates `left`
// and `right` by calling evaluate, then applies its operator to the two
// answers. Pick the operator with `switch (node.kind)`: one `case` per
// operator, and `return` the answer right inside each case (`return` also
// leaves the switch, so no `break` is needed; priorityLabel in Day 05's
// examples/03-todo-store.ts is written this way). Four `if`s with no
// `return` at the end give TS2366, because TypeScript cannot tell that a
// chain of `if`s covers every operator. "/" is JavaScript's division, so
// 7 / 2 is 3.5. The tests check that evaluate calls itself.
// evaluate(the tree above) -> 7
export function evaluate(node: SyntaxNode): number {
  // TODO: base case, two recursive calls, then a switch
  throw new Error("TODO：尚未完成 evaluate");
}

// How many nodes the tree has, counting this node, every node under
// `left` and every node under `right`. When `left` or `right` is missing,
// count only the nodes that are there (countNodes does not throw).
// countNodes({ kind: "number", value: 5 }) -> 1
// countNodes(the tree above) -> 5
export function countNodes(node: SyntaxNode): number {
  // TODO: 1 for this node, plus the nodes on each side that exists
  throw new Error("TODO：尚未完成 countNodes");
}

// The tree written back as text. A number node is its number as text; an
// operator node is "(" + left as text + " " + operator + " " + right as
// text + ")", so every operator gets its own pair of brackets.
// toText({ kind: "number", value: 42 }) -> "42"
// toText(the tree above) -> "(1 + (2 * 3))"
export function toText(node: SyntaxNode): string {
  // TODO: base case, then a template literal with two recursive calls
  throw new Error("TODO：尚未完成 toText");
}
