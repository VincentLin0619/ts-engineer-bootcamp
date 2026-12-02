// Exercise 02: higher-order functions.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/15
//
// Every function here works with number functions: a function that takes
// one number and gives back one number. The type below is a name for
// exactly that shape, (value: number) => number.

export type NumberFunction = (value: number) => number;

// Call `fn` on `value`, then call `fn` again on that result, and return
// the second result.
// applyTwice((x) => x + 3, 10) -> 16
// applyTwice((x) => x * x, 3) -> 81
export function applyTwice(fn: NumberFunction, value: number): number {
  // TODO: two calls, one inside the other
  throw new Error("TODO：尚未完成 applyTwice");
}

// Return a NEW function that runs `g` first and then runs `f` on g's
// result: compose(f, g)(x) is f(g(x)). compose itself must not call `f`
// or `g`; only the function it returns does, each time it is called
// (the test checks).
// const addOne = (x) => x + 1;
// const double = (x) => x * 2;
// compose(addOne, double)(5) -> addOne(double(5)) -> 11
// compose(double, addOne)(5) -> double(addOne(5)) -> 12
export function compose(f: NumberFunction, g: NumberFunction): NumberFunction {
  // TODO: return an arrow function
  throw new Error("TODO：尚未完成 compose");
}

// Return a new function that multiplies its value by `factor`. Every
// function it returns remembers its own factor.
// makeMultiplier(3)(7) -> 21
// makeMultiplier(0.5)(10) -> 5
export function makeMultiplier(factor: number): NumberFunction {
  // TODO: return an arrow function that uses factor
  throw new Error("TODO：尚未完成 makeMultiplier");
}

// Run `value` through every function in `steps`, in order: the first step
// gets `value`, and every next step gets the result of the step before
// it. Return the last result. With no steps, return `value` unchanged.
// pipeline(5, [addOne, double]) -> double(addOne(5)) -> 12
// pipeline(5, [double, addOne]) -> addOne(double(5)) -> 11
// pipeline(5, []) -> 5
export function pipeline(
  value: number,
  steps: readonly NumberFunction[],
): number {
  // TODO: pass the result along, one step at a time
  throw new Error("TODO：尚未完成 pipeline");
}
