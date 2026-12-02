// Exercise 01: types as lists of allowed values.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/14
//
// Here a type is written as the list of values it allows. For example,
// ["low", "medium", "high"] stands for "low" | "medium" | "high". An empty
// list stands for `never`: no value is allowed.
// Do not change the arrays passed in: the answers are new arrays.
// To remember which values you have already seen, a Set from CS 10 works
// (`has` asks, `add` puts a value in). `some` from Day 04 also works.

export type AllowedValues = readonly string[];

// Every value allowed by `a` or by `b`: the union a | b.
// Each value appears only once: first the values of `a` in their order,
// then the values of `b` that are not in the answer yet, in their order.
// unionOf(["low", "medium"], ["medium", "high"]) -> ["low", "medium", "high"]
// unionOf(["low", "low"], []) -> ["low"]
// unionOf([], []) -> []
export function unionOf(a: AllowedValues, b: AllowedValues): string[] {
  // TODO: go through a, then b, and skip values already in the answer
  throw new Error("TODO：尚未完成 unionOf");
}

// Only the values allowed by both `a` and `b`, in the order of `a`, each
// value once. When `a` and `b` have nothing in common, the answer is []
// (never).
// intersectionOf(["low", "medium"], ["medium", "high"]) -> ["medium"]
// intersectionOf(["low"], ["high"]) -> []
export function intersectionOf(a: AllowedValues, b: AllowedValues): string[] {
  // TODO: keep the values of a that b also has
  throw new Error("TODO：尚未完成 intersectionOf");
}

// true when a value of type `source` can be put where type `target` is
// expected: every value in `source` is also in `target`. The order does
// not matter. An empty `source` (never) has no value that could break the
// rule, so it fits anywhere: the answer is true.
// isAssignable(["high"], ["low", "medium", "high"]) -> true
// isAssignable(["low", "urgent"], ["low", "medium", "high"]) -> false
// isAssignable([], ["low"]) -> true
// isAssignable(["low"], []) -> false
export function isAssignable(
  source: AllowedValues,
  target: AllowedValues,
): boolean {
  // TODO: check every value of source
  throw new Error("TODO：尚未完成 isAssignable");
}
