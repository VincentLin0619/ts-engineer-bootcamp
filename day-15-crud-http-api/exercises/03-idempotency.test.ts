import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { canRetrySafely, isIdempotent } = await loadExercise<
  typeof import("./03-idempotency.ts")
>(import.meta.dir, "03-idempotency");

describe("練習 03（加練）：冪等性與安全重試", () => {
  test("isIdempotent：送幾次結果都一樣的方法", () => {
    expect(isIdempotent("GET")).toBe(true);
    expect(isIdempotent("HEAD")).toBe(true);
    expect(isIdempotent("PUT")).toBe(true);
    expect(isIdempotent("DELETE")).toBe(true);
    expect(isIdempotent("OPTIONS")).toBe(true);
  });

  test("isIdempotent：重送可能多做一次的方法", () => {
    expect(isIdempotent("POST")).toBe(false);
    expect(isIdempotent("PATCH")).toBe(false);
    expect(isIdempotent("HELLO")).toBe(false);
  });

  test("canRetrySafely：冪等的方法遇到暫時的失敗可以重試", () => {
    expect(canRetrySafely("GET", "network-error")).toBe(true);
    expect(canRetrySafely("GET", 503)).toBe(true);
    expect(canRetrySafely("PUT", 500)).toBe(true);
    expect(canRetrySafely("DELETE", 429)).toBe(true);
  });

  test("canRetrySafely：client 自己的錯，重試也沒用", () => {
    expect(canRetrySafely("GET", 404)).toBe(false);
    expect(canRetrySafely("GET", 400)).toBe(false);
    expect(canRetrySafely("PUT", 200)).toBe(false);
  });

  test("canRetrySafely：不冪等的方法不可以自動重試", () => {
    expect(canRetrySafely("POST", "network-error")).toBe(false);
    expect(canRetrySafely("POST", 503)).toBe(false);
    expect(canRetrySafely("PATCH", 500)).toBe(false);
  });
});
