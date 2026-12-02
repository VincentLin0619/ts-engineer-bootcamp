import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Token } from "./01-tokenize.ts";
import type { Operator, SyntaxNode } from "./02-syntax-tree.ts";
import type { Cursor } from "./03-calculator.ts";

const { calculate, parse, parseAtom, parseProduct, parseSum } =
  await loadExercise<typeof import("./03-calculator.ts")>(
    import.meta.dir,
    "03-calculator",
  );

// Build tokens without exercise 01: the pieces must be separated by
// spaces, as in "( 1 + 2 ) * 3".
const toToken = (text: string): Token => {
  if (text === "(" || text === ")") {
    return { kind: "paren", text };
  }
  if (text === "+" || text === "-" || text === "*" || text === "/") {
    return { kind: "operator", text };
  }
  return { kind: "number", text };
};
const tokens = (source: string): Token[] =>
  source === "" ? [] : source.split(" ").map(toToken);
const cursorOf = (source: string): Cursor => ({
  tokens: tokens(source),
  position: 0,
});

// Small helpers to build the expected trees.
const num = (value: number): SyntaxNode => ({ kind: "number", value });
const op = (
  kind: Operator,
  left: SyntaxNode,
  right: SyntaxNode,
): SyntaxNode => ({ kind, value: 0, left, right });

describe("練習 03：遞迴下降的計算機", () => {
  test("parseAtom 讀一個數字，游標往後移一格", () => {
    const cursor = cursorOf("42 + 1");
    expect(parseAtom(cursor)).toEqual(num(42));
    expect(cursor.position).toBe(1);
  });

  test("parseAtom 讀括號裡的整個算式，括號不會變成節點", () => {
    const cursor = cursorOf("( 1 + 2 ) * 3");
    expect(parseAtom(cursor)).toEqual(op("+", num(1), num(2)));
    expect(cursor.position).toBe(5);
  });

  test("parseProduct 先乘除，由左往右結合", () => {
    const cursor = cursorOf("2 * 3 / 4");
    expect(parseProduct(cursor)).toEqual(
      op("/", op("*", num(2), num(3)), num(4)),
    );
    expect(cursor.position).toBe(5);
  });

  test("parseProduct 遇到 + 就停下來，留給 parseSum", () => {
    const cursor = cursorOf("2 * 3 + 4");
    expect(parseProduct(cursor)).toEqual(op("*", num(2), num(3)));
    expect(cursor.position).toBe(3);
  });

  test("parseSum 乘法在樹的下面，所以先算", () => {
    expect(parseSum(cursorOf("1 + 2 * 3"))).toEqual(
      op("+", num(1), op("*", num(2), num(3))),
    );
    expect(parseSum(cursorOf("1 * 2 + 3"))).toEqual(
      op("+", op("*", num(1), num(2)), num(3)),
    );
  });

  test("parseSum 由左往右結合：8 - 3 - 2 是 (8 - 3) - 2", () => {
    expect(parseSum(cursorOf("8 - 3 - 2"))).toEqual(
      op("-", op("-", num(8), num(3)), num(2)),
    );
  });

  test("parse 用括號改變樹的形狀", () => {
    expect(parse(tokens("( 1 + 2 ) * 3"))).toEqual(
      op("*", op("+", num(1), num(2)), num(3)),
    );
    expect(parse(tokens("( ( 7 ) )"))).toEqual(num(7));
  });

  test("parse 不改動傳進來的 token 陣列", () => {
    const list = tokens("1 + 2");
    parse(list);
    expect(list).toEqual(tokens("1 + 2"));
  });

  test("parse 算式不完整", () => {
    expect(() => parse([])).toThrow("語法錯誤：算式不完整");
    expect(() => parse(tokens("1 +"))).toThrow("語法錯誤：算式不完整");
    expect(() => parse(tokens("( 1 + 2 ) *"))).toThrow("語法錯誤：算式不完整");
  });

  test("parse 不應該出現的 token", () => {
    expect(() => parse(tokens("+ 1"))).toThrow("語法錯誤：不應該出現「+」");
    expect(() => parse(tokens("1 + * 2"))).toThrow("語法錯誤：不應該出現「*」");
    expect(() => parse(tokens("( )"))).toThrow("語法錯誤：不應該出現「)」");
  });

  test("parse 缺少右括號", () => {
    expect(() => parse(tokens("( 1 + 2"))).toThrow("語法錯誤：缺少「)」");
    expect(() => parse(tokens("( 1 2 )"))).toThrow("語法錯誤：缺少「)」");
  });

  test("parse 讀完算式還有剩下的 token", () => {
    expect(() => parse(tokens("1 + 2 )"))).toThrow("語法錯誤：多出了「)」");
    expect(() => parse(tokens("1 2"))).toThrow("語法錯誤：多出了「2」");
  });

  test("calculate 從文字一路算出答案", () => {
    expect(calculate("1 + 2 * 3")).toBe(7);
    expect(calculate("(1 + 2) * 3")).toBe(9);
    expect(calculate("8 - 3 - 2")).toBe(3);
    expect(calculate("16 / 4 / 2")).toBe(2);
    expect(calculate("2*(3+4)*5")).toBe(70);
    expect(calculate("  42 ")).toBe(42);
    expect(calculate("((7))")).toBe(7);
  });

  test("calculate 把每一步的錯誤原封不動丟出來", () => {
    expect(() => calculate("1 + a")).toThrow("第 5 欄：無法辨識的字元「a」");
    expect(() => calculate("1 + * 2")).toThrow("語法錯誤：不應該出現「*」");
    expect(() => calculate("")).toThrow("語法錯誤：算式不完整");
  });
});
