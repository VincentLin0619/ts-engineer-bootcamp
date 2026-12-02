import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Expr } from "./03-mini-type-checker.ts";

const { typeOf } = await loadExercise<
  typeof import("./03-mini-type-checker.ts")
>(import.meta.dir, "03-mini-type-checker");

// Small helpers that build syntax trees, so the tests stay readable.
const num = (value: number): Expr => ({ kind: "number", value });
const str = (value: string): Expr => ({ kind: "string", value });
const bool = (value: boolean): Expr => ({ kind: "boolean", value });
const add = (left: Expr, right: Expr): Expr => ({
  kind: "add",
  args: [left, right],
});
const equals = (left: Expr, right: Expr): Expr => ({
  kind: "equals",
  args: [left, right],
});
const ifThen = (condition: Expr, then: Expr, otherwise: Expr): Expr => ({
  kind: "if",
  args: [condition, then, otherwise],
});

describe("練習 03：迷你型別檢查器", () => {
  test("葉節點的型別就是它的 kind", () => {
    expect(typeOf(num(1))).toBe("number");
    expect(typeOf(str("買牛奶"))).toBe("string");
    expect(typeOf(bool(true))).toBe("boolean");
  });

  test("add：兩個 number 得到 number，兩個 string 得到 string", () => {
    expect(typeOf(add(num(1), num(2)))).toBe("number");
    expect(typeOf(add(str("買"), str("牛奶")))).toBe("string");
    expect(typeOf(add(add(num(1), num(2)), num(3)))).toBe("number");
  });

  test("add：兩邊不一樣或是 boolean 時丟出錯誤", () => {
    expect(typeOf(add(num(1), num(2)))).toBe("number");
    expect(() => typeOf(add(num(1), bool(true)))).toThrow(
      "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 number 和 boolean",
    );
    expect(() => typeOf(add(str("1"), num(1)))).toThrow(
      "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 string 和 number",
    );
    expect(() => typeOf(add(bool(true), bool(false)))).toThrow(
      "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 boolean 和 boolean",
    );
  });

  test("equals：兩邊同型別，結果是 boolean", () => {
    expect(typeOf(equals(num(1), num(2)))).toBe("boolean");
    expect(typeOf(equals(str("a"), add(str("a"), str("b"))))).toBe("boolean");
    expect(() => typeOf(equals(num(1), str("1")))).toThrow(
      "型別錯誤：equals 的兩邊型別必須相同，拿到 number 和 string",
    );
  });

  test("if：條件是 boolean，兩個分支同型別，結果是分支的型別", () => {
    expect(typeOf(ifThen(bool(true), num(1), num(2)))).toBe("number");
    expect(typeOf(ifThen(equals(num(1), num(1)), str("是"), str("否")))).toBe(
      "string",
    );
    expect(() => typeOf(ifThen(num(1), num(1), num(2)))).toThrow(
      "型別錯誤：if 的條件必須是 boolean，拿到 number",
    );
    expect(() => typeOf(ifThen(bool(true), num(1), str("2")))).toThrow(
      "型別錯誤：if 的兩個分支型別必須相同，拿到 number 和 string",
    );
  });

  test("if：條件和分支都不對時，先回報條件", () => {
    expect(typeOf(ifThen(bool(false), num(1), num(2)))).toBe("number");
    expect(() => typeOf(ifThen(str("x"), num(1), str("2")))).toThrow(
      "型別錯誤：if 的條件必須是 boolean，拿到 string",
    );
  });

  test("子節點裡的錯誤原封不動往外丟", () => {
    expect(typeOf(add(num(1), num(1)))).toBe("number");
    expect(() =>
      typeOf(ifThen(equals(num(1), str("a")), num(1), num(2))),
    ).toThrow("型別錯誤：equals 的兩邊型別必須相同，拿到 number 和 string");
    expect(() => typeOf(add(num(1), add(num(2), bool(true))))).toThrow(
      "型別錯誤：add 的兩邊必須同為 number 或同為 string，拿到 number 和 boolean",
    );
  });

  test("少了子節點時，argAt 丟出的語法錯誤往外傳", () => {
    expect(typeOf(add(num(1), num(1)))).toBe("number");
    expect(() => typeOf({ kind: "add", args: [num(1)] })).toThrow(
      "語法錯誤：add 缺少第 2 個子節點",
    );
    expect(() => typeOf({ kind: "if" })).toThrow(
      "語法錯誤：if 缺少第 1 個子節點",
    );
  });
});
