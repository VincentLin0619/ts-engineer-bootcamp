// Exercise 01: using a stack.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/11
//
// Use an array as the stack: its end is the top. `push` puts a value on
// top, `pop` takes the top value off and returns it (undefined when the
// stack is empty).

// Type pieces of text, where the step "UNDO" takes back the most recent
// piece still there (when nothing is left, "UNDO" does nothing). Return
// the pieces that remain, added together in order into one string.
// undoTyping(["你好", "，", "世界", "UNDO", "台灣"]) -> "你好，台灣"
// undoTyping(["a", "UNDO", "UNDO", "b"]) -> "b"
// undoTyping([]) -> ""
export function undoTyping(steps: readonly string[]): string {
  // TODO: push the pieces, pop on "UNDO", then add up what is left
  throw new Error("TODO：尚未完成 undoTyping");
}

// Work out a postfix expression: numbers and the operators + - * /,
// separated by single spaces, with each operator written after its two
// numbers. "3 4 + 2 *" means (3 + 4) * 2.
// `expression.split(" ")` cuts the text at each space:
// "3 4 +".split(" ") -> ["3", "4", "+"]
// Go through the pieces in order. A number goes on the stack. An operator
// pops the right number first, then the left number, and pushes
// left (operator) right. At the end exactly one number must be left: it
// is the answer.
// A value from `pop` or read by index may be undefined: check it with `if`
// before using it.
// Throw an Error when the expression is not valid: an operator finds
// fewer than two numbers on the stack, or the stack does not end with
// exactly one number.
// evaluatePostfix("3 4 +") -> 7
// evaluatePostfix("3 4 + 2 *") -> 14
// evaluatePostfix("7 2 -") -> 5 (7 - 2, not 2 - 7)
// evaluatePostfix("3 +") -> throws an Error
export function evaluatePostfix(expression: string): number {
  // TODO: one stack of numbers, one loop over the pieces
  throw new Error("TODO：尚未完成 evaluatePostfix");
}
