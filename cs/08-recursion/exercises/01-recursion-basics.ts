// Exercise 01: recursion basics.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/08
//
// Every function here must call itself. Do not use `for` or `while`
// loops in this file: the tests check for them. Each function needs a
// base case (the smallest problem, answered directly) and a recursive
// case (call itself with a smaller problem, then build on that answer).

// n! = n × (n − 1) × … × 1, and 0! is 1. `n` is a whole number, 0 or more.
// factorial(5) -> 120
// factorial(0) -> 1
export function factorial(n: number): number {
  // TODO: base case n === 0, otherwise n times factorial(n - 1)
  throw new Error("TODO：尚未完成 factorial");
}

// `base` multiplied by itself `exponent` times. `exponent` is a whole
// number, 0 or more, and anything to the power 0 is 1.
// power(2, 10) -> 1024
// power(7, 0) -> 1
export function power(base: number, exponent: number): number {
  // TODO: base case exponent === 0
  throw new Error("TODO：尚未完成 power");
}

// `text` repeated `times` times, joined with nothing in between.
// `times` is a whole number, 0 or more.
// repeatText("哈", 3) -> "哈哈哈"
// repeatText("ab", 0) -> ""
export function repeatText(text: string, times: number): string {
  // TODO: base case times === 0
  throw new Error("TODO：尚未完成 repeatText");
}

// The total of every value. Take the list apart with destructuring:
// `const [first, ...rest] = values;` then the total is `first` plus the
// total of `rest`. `first` may be undefined: check it with `if`. When it
// is undefined the list is empty, and an empty list adds up to 0.
// Do not change the array passed in.
// sumList([3, 5, 2]) -> 10
// sumList([]) -> 0
export function sumList(values: readonly number[]): number {
  // TODO: base case: an empty list
  throw new Error("TODO：尚未完成 sumList");
}
