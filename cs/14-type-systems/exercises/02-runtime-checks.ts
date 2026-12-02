// Exercise 02: checking values while the program runs.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/14
//
// Types are removed before the program runs, so data from outside (a
// file, a form, the network) has to be checked by code that runs.
// `typeof value` gives "string", "number", "boolean", "undefined",
// "object" or "function" (plus two kinds you will not meet here). It
// gives "object" for null and for arrays too.
// Array.isArray(value) is true only when value is an array.

// A short name for what a value is while the program runs: "null" for
// null, "array" for an array, otherwise whatever typeof gives.
// typeTag(null) -> "null"
// typeTag([1, 2]) -> "array"
// typeTag({ title: "買牛奶" }) -> "object"
// typeTag("買牛奶") -> "string"
// typeTag(undefined) -> "undefined"
export function typeTag(value: unknown): string {
  // TODO: check null and arrays first, then fall back to typeof
  throw new Error("TODO：尚未完成 typeTag");
}

// One property the object must have, and the typeof result its value
// must give.
export type Field = { name: string; type: "string" | "number" | "boolean" };

// true when `value` is an object with every field in `fields`:
// - it is an object: typeof gives "object", it is not null, and it is not
//   an array;
// - for every field, typeof of the property with that name gives the
//   field's type. A missing property gives "undefined", so it fails.
// Properties that are not in `fields` are fine: like TypeScript, only
// look at what the fields ask for. With no fields, every such object
// matches.
// To read a property whose name is in a variable: check that `value` is
// an object first, then treat it as an object with any property names:
//   const record = value as { [key: string]: unknown };
//   record[field.name] // unknown: check it with typeof
// With todoFields = [{ name: "title", type: "string" },
//                    { name: "done", type: "boolean" }]:
// matchesShape({ title: "買牛奶", done: false }, todoFields) -> true
// matchesShape({ title: "買牛奶", done: false, id: 1 }, todoFields) -> true
// matchesShape({ title: "買牛奶" }, todoFields) -> false (done is missing)
// matchesShape({ title: "買牛奶", done: "no" }, todoFields) -> false
// matchesShape(null, todoFields) -> false
// matchesShape([], []) -> false (an array is not this kind of object)
export function matchesShape(
  value: unknown,
  fields: readonly Field[],
): boolean {
  // TODO: is it an object? then check every field
  throw new Error("TODO：尚未完成 matchesShape");
}

// The positions (indexes) in `values` whose value does not match
// `fields`, from small to large. When every value matches, or `values` is
// empty, the answer is [].
// findInvalid([{ title: "a", done: true }, "a", { title: "b" }], todoFields)
//   -> [1, 2]
export function findInvalid(
  values: readonly unknown[],
  fields: readonly Field[],
): number[] {
  // TODO: use matchesShape on every value and remember the positions
  throw new Error("TODO：尚未完成 findInvalid");
}
