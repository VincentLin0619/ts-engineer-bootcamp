import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Field } from "./02-runtime-checks.ts";

const { findInvalid, matchesShape, typeTag } = await loadExercise<
  typeof import("./02-runtime-checks.ts")
>(import.meta.dir, "02-runtime-checks");

const todoFields: Field[] = [
  { name: "title", type: "string" },
  { name: "done", type: "boolean" },
];

describe("練習 02：在執行時檢查值", () => {
  test("typeTag 分得出 null 和陣列", () => {
    expect(typeTag(null)).toBe("null");
    expect(typeTag([1, 2])).toBe("array");
    expect(typeTag([])).toBe("array");
  });

  test("typeTag 其他的值回傳 typeof 的結果", () => {
    expect(typeTag({ title: "買牛奶" })).toBe("object");
    expect(typeTag("買牛奶")).toBe("string");
    expect(typeTag(42)).toBe("number");
    expect(typeTag(false)).toBe("boolean");
    expect(typeTag(undefined)).toBe("undefined");
    expect(typeTag(() => 1)).toBe("function");
  });

  test("matchesShape 每個欄位都在、typeof 也對才是 true", () => {
    expect(matchesShape({ title: "買牛奶", done: false }, todoFields)).toBe(
      true,
    );
    expect(matchesShape({ title: "買牛奶" }, todoFields)).toBe(false);
    expect(matchesShape({ title: "買牛奶", done: "no" }, todoFields)).toBe(
      false,
    );
    expect(matchesShape({ title: 1, done: true }, todoFields)).toBe(false);
  });

  test("matchesShape 多出來的屬性沒關係，只看欄位要求的", () => {
    expect(
      matchesShape({ title: "買牛奶", done: false, id: 1 }, todoFields),
    ).toBe(true);
    expect(matchesShape({ price: 30 }, [])).toBe(true);
    expect(matchesShape({}, [])).toBe(true);
  });

  test("matchesShape 不是物件、是 null 或是陣列時回傳 false", () => {
    expect(matchesShape({ title: "買牛奶", done: false }, todoFields)).toBe(
      true,
    );
    expect(matchesShape(null, todoFields)).toBe(false);
    expect(matchesShape(undefined, todoFields)).toBe(false);
    expect(matchesShape("買牛奶", todoFields)).toBe(false);
    expect(matchesShape(42, [])).toBe(false);
    expect(matchesShape(null, [])).toBe(false);
    expect(matchesShape([], [])).toBe(false);
    expect(matchesShape(["買牛奶", false], todoFields)).toBe(false);
  });

  test("findInvalid 回傳不符合的位置，由小到大", () => {
    expect(
      findInvalid(
        [{ title: "a", done: true }, "a", { title: "b" }, null],
        todoFields,
      ),
    ).toEqual([1, 2, 3]);
    expect(
      findInvalid(
        [
          { title: "a", done: true },
          { title: "b", done: false },
        ],
        todoFields,
      ),
    ).toEqual([]);
    expect(findInvalid([], todoFields)).toEqual([]);
  });
});
