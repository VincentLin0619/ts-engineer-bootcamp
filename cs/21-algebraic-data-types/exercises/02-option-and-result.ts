// Exercise 02: Option and Result.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/21
//
// A parameter whose type looks like `(value: TItem) => boolean` is a
// function: it takes a TItem and returns a boolean. Call it like any other
// function: predicate(value).

// A value that may be missing: either "some" value, or "none".
export type Option<TValue> = { kind: "some"; value: TValue } | { kind: "none" };

// A value that is either a success carrying a value, or a failure carrying
// an error (the same shape as in Day 17).
export type Result<TValue, TError> =
  { ok: true; value: TValue } | { ok: false; error: TError };

// Return the first value for which `predicate` returns true, as
// { kind: "some", value }. When no value matches (or the array is empty),
// return { kind: "none" }.
// A value in the array may itself be undefined: when that is the value
// that matches, return { kind: "some", value: undefined }. So go through
// the values with for...of and return as soon as one matches.
// findFirst([3, 8, 12], (value) => value > 5) -> { kind: "some", value: 8 }
// findFirst([3, 4], (value) => value > 5) -> { kind: "none" }
// findFirst([], (value) => value > 5) -> { kind: "none" }
export function findFirst<TItem>(
  values: readonly TItem[],
  predicate: (value: TItem) => boolean,
): Option<TItem> {
  // TODO: return "some" for the first match, "none" at the end
  throw new Error("TODO：尚未完成 findFirst");
}

// For "some", call `fn` with the value and return { kind: "some", value:
// <what fn returned> }. For "none", return { kind: "none" } without
// calling `fn` at all.
// mapOption({ kind: "some", value: 4 }, (value) => value * 10)
//   -> { kind: "some", value: 40 }
// mapOption({ kind: "none" }, (value) => value * 10) -> { kind: "none" }
export function mapOption<TValue, TResult>(
  option: Option<TValue>,
  fn: (value: TValue) => TResult,
): Option<TResult> {
  // TODO: check option.kind first
  throw new Error("TODO：尚未完成 mapOption");
}

// Return the value inside "some", or `fallback` for "none".
// unwrapOr({ kind: "some", value: 4 }, 0) -> 4
// unwrapOr({ kind: "none" }, 0) -> 0
export function unwrapOr<TValue>(
  option: Option<TValue>,
  fallback: TValue,
): TValue {
  // TODO: check option.kind first
  throw new Error("TODO：尚未完成 unwrapOr");
}

// Read how many cups a customer wants. First remove the spaces at both
// ends with text.trim(), then check these rules in this order and return
// the first failure:
//   1. Nothing is left: error "請輸入數量"
//   2. It is not a whole number (convert with Number(), then check with
//      Number.isInteger): error "「<text>」不是整數", where <text> is the
//      trimmed text, for example "「abc」不是整數"
//   3. It is less than 1: error "數量至少 1 杯"
//   4. It is more than 20: error "一次最多 20 杯"
// Otherwise return { ok: true, value: <the number> }.
// parseQuantity(" 3 ") -> { ok: true, value: 3 }
// parseQuantity("") -> { ok: false, error: "請輸入數量" }
// parseQuantity("2.5") -> { ok: false, error: "「2.5」不是整數" }
// parseQuantity("0") -> { ok: false, error: "數量至少 1 杯" }
// parseQuantity("21") -> { ok: false, error: "一次最多 20 杯" }
export function parseQuantity(text: string): Result<number, string> {
  // TODO: trim, then check the four rules in order
  throw new Error("TODO：尚未完成 parseQuantity");
}

// When every result is a success, return one success whose value is an
// array of all their values, in the same order. Otherwise return the first
// failure (the one closest to the start of the array). An empty array is a
// success with an empty array. Do not change the array you are given.
// The array you build needs a type: const values: TValue[] = [].
// collectResults([{ ok: true, value: 2 }, { ok: true, value: 5 }])
//   -> { ok: true, value: [2, 5] }
// collectResults([{ ok: true, value: 2 }, { ok: false, error: "A" },
//                 { ok: false, error: "B" }])
//   -> { ok: false, error: "A" }
// collectResults([]) -> { ok: true, value: [] }
export function collectResults<TValue, TError>(
  results: readonly Result<TValue, TError>[],
): Result<TValue[], TError> {
  // TODO: collect the values, stop at the first failure
  throw new Error("TODO：尚未完成 collectResults");
}
