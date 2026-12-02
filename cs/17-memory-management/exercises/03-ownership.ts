// Exercise 03: check ownership rules, the way the Rust compiler does.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/17
//
// A program is a list of steps, numbered from 1:
// - "create": a new variable `name` owns a new value.
// - "move": the value of `name` moves to a new variable `to`. `name` no
//   longer owns anything, and `to` owns the value. A move step always has
//   `to`; other steps do not.
// - "use": the program reads `name`.
// - "end": `name` reaches the end of its scope and no longer exists. If it
//   still owns its value, that value is released (dropped) at this step;
//   if its value was moved away, nothing is released.
// The `name` of a create step and the `to` of a move step are always new
// names that no earlier step has used.
//
// Two kinds of error:
// - "use" or "move" of a variable whose value was moved away gives
//   "第 N 步：NAME 的值已經移交給 TO，不能再使用", where TO is the
//   variable the value moved to from NAME.
// - "use", "move" or "end" of a name that does not exist (never created,
//   or already ended) gives "第 N 步：找不到變數 NAME".
// A step with an error changes nothing.
// `to` is optional in the type, so check it with `if (step.to !== undefined)`
// before you use it. You may write one helper function that both exported
// functions use.

export type Step = {
  action: "create" | "move" | "use" | "end";
  name: string;
  to?: string;
};

// The error messages for the steps, in step order. No errors: [].
// checkOwnership([
//   { action: "create", name: "a" },
//   { action: "move", name: "a", to: "b" },
//   { action: "use", name: "a" },
// ]) -> ["第 3 步：a 的值已經移交給 b，不能再使用"]
export function checkOwnership(steps: readonly Step[]): string[] {
  // TODO: remember which variables own a value, and where moved values went
  throw new Error("TODO：尚未完成 checkOwnership");
}

// The names of the variables whose values are released, in the order they
// are released. An "end" step of a variable that still owns its value
// releases it at that step. After the last step, every variable that still
// owns a value is released, newest first: the reverse of the order the
// variables were created (a move step creates `to` at that step). Steps
// with an error change nothing, as in checkOwnership.
// dropOrder([
//   { action: "create", name: "a" },
//   { action: "create", name: "b" },
//   { action: "move", name: "a", to: "c" },
// ]) -> ["c", "b"]
export function dropOrder(steps: readonly Step[]): string[] {
  // TODO: replay the steps, then release what is left from newest to oldest
  throw new Error("TODO：尚未完成 dropOrder");
}
