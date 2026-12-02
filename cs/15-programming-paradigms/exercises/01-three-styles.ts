// Exercise 01: the same job in three styles.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/15
//
// "Even" means value % 2 === 0 (% gives the remainder after dividing by 2).
// Negative numbers work the same way: -2 is even, and (-2) * (-2) is 4.
// 0 is even too. Do not change the array passed in.

// Imperative style: add up the squares of the even numbers, step by step.
// Keep the running total in a `let` variable and use a loop (`for`,
// `for...of` or `while`). Do not use map, filter or reduce: the test
// checks. If you read values by index, the value may be undefined: store
// it in a variable and check it with `if (value !== undefined)` first.
// An empty array, or one with no even numbers, gives 0.
// sumOfEvenSquaresLoop([1, 2, 3, 4]) -> 2 * 2 + 4 * 4 = 20
// sumOfEvenSquaresLoop([-2, 5, 6]) -> 4 + 36 = 40
// sumOfEvenSquaresLoop([]) -> 0
export function sumOfEvenSquaresLoop(values: readonly number[]): number {
  // TODO: one `let` total, one loop, one `if`
  throw new Error("TODO：尚未完成 sumOfEvenSquaresLoop");
}

// Functional style: the same answer, written as one chain: filter keeps
// the even numbers, map turns each one into its square, and reduce adds
// the squares up, starting from 0. Use all three, and no `for` or `while`
// loop: the test checks. An empty array, or one with no even numbers,
// gives 0.
// sumOfEvenSquaresChain([1, 2, 3, 4]) -> 20
// sumOfEvenSquaresChain([]) -> 0
export function sumOfEvenSquaresChain(values: readonly number[]): number {
  // TODO: values.filter(...).map(...).reduce(..., 0)
  throw new Error("TODO：尚未完成 sumOfEvenSquaresChain");
}

export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  priority: Priority;
};

// A pure function. Return a NEW array in which the todo with this `id` is
// replaced by a new object that has `done: true`; every other todo stays
// as it is. When no todo has this `id`, return a new array with the same
// todos. Do not change `todos` or any todo object in it (no push, no
// `todo.done = true`), so calling it twice with the same input gives the
// same result. Day 04: map, plus spread to copy one object.
// completeTodo([{ id: 1, title: "買牛奶", done: false, priority: "high" }], 1)
//   -> [{ id: 1, title: "買牛奶", done: true, priority: "high" }]
export function completeTodo(todos: readonly Todo[], id: number): Todo[] {
  // TODO: map, and a new object for the todo with this id
  throw new Error("TODO：尚未完成 completeTodo");
}
