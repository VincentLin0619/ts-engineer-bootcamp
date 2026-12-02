// Reference solution for exercise 02: Option and Result.

export type Option<TValue> = { kind: "some"; value: TValue } | { kind: "none" };

export type Result<TValue, TError> =
  { ok: true; value: TValue } | { ok: false; error: TError };

export function findFirst<TItem>(
  values: readonly TItem[],
  predicate: (value: TItem) => boolean,
): Option<TItem> {
  for (const value of values) {
    if (predicate(value)) {
      return { kind: "some", value };
    }
  }
  return { kind: "none" };
}

export function mapOption<TValue, TResult>(
  option: Option<TValue>,
  fn: (value: TValue) => TResult,
): Option<TResult> {
  if (option.kind === "none") {
    return { kind: "none" };
  }
  // Narrowed to { kind: "some"; value: TValue }
  return { kind: "some", value: fn(option.value) };
}

export function unwrapOr<TValue>(
  option: Option<TValue>,
  fallback: TValue,
): TValue {
  return option.kind === "some" ? option.value : fallback;
}

export function parseQuantity(text: string): Result<number, string> {
  const trimmed = text.trim();
  if (trimmed === "") {
    return { ok: false, error: "請輸入數量" };
  }
  const quantity = Number(trimmed);
  if (!Number.isInteger(quantity)) {
    return { ok: false, error: `「${trimmed}」不是整數` };
  }
  if (quantity < 1) {
    return { ok: false, error: "數量至少 1 杯" };
  }
  if (quantity > 20) {
    return { ok: false, error: "一次最多 20 杯" };
  }
  return { ok: true, value: quantity };
}

export function collectResults<TValue, TError>(
  results: readonly Result<TValue, TError>[],
): Result<TValue[], TError> {
  const values: TValue[] = [];
  for (const result of results) {
    if (!result.ok) {
      // Narrowed to the failure shape: stop here and pass it on.
      return { ok: false, error: result.error };
    }
    values.push(result.value);
  }
  return { ok: true, value: values };
}
