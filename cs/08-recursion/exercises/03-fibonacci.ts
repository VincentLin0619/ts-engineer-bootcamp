// Exercise 03: the cost of recursion (Fibonacci numbers).
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/08
//
// The Fibonacci numbers start 0, 1, and every next number is the sum of
// the two before it: 0, 1, 1, 2, 3, 5, 8, 13, 21, ...
// Position 0 is 0, position 1 is 1. `n` is a whole number, 0 or more.

// Recursive version, written exactly like the definition:
// positions 0 and 1 are base cases, otherwise
// fibonacci(n - 1) + fibonacci(n - 2). Do not use a loop.
// fibonacci(10) -> 55
export function fibonacci(n: number): number {
  // TODO: two base cases, then two recursive calls
  throw new Error("TODO：尚未完成 fibonacci");
}

// How many times does the recursive `fibonacci(n)` call happen in total,
// counting the first call? Work it out with recursion too:
// for n = 0 or n = 1 the answer is 1 (just that call); otherwise it is
// 1 (this call) + countCalls(n - 1) + countCalls(n - 2).
// countCalls(4) -> 9
// countCalls(10) -> 177
export function countCalls(n: number): number {
  // TODO: same shape as fibonacci, different base value and sum
  throw new Error("TODO：尚未完成 countCalls");
}

// Loop version, O(n): walk from position 0 up to position n, keeping only
// the last two numbers. No recursion here.
// fibonacciFast(10) -> 55
// fibonacciFast(70) -> 190392490709135
export function fibonacciFast(n: number): number {
  // TODO: a for loop that keeps the previous two numbers
  throw new Error("TODO：尚未完成 fibonacciFast");
}
