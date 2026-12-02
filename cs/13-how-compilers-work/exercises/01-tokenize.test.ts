import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { countTokens, isDigit, tokenize } = await loadExercise<
  typeof import("./01-tokenize.ts")
>(import.meta.dir, "01-tokenize");

describe("練習 01：斷詞", () => {
  test("isDigit 只認一個 0 到 9 的字元", () => {
    for (const char of ["0", "1", "5", "7", "9"]) {
      expect(isDigit(char)).toBe(true);
    }
    for (const char of ["a", " ", "+", "(", ".", "５"]) {
      expect(isDigit(char)).toBe(false);
    }
  });

  test("isDigit 空字串和超過一個字元都不算", () => {
    expect(isDigit("")).toBe(false);
    expect(isDigit("12")).toBe(false);
  });

  test("tokenize 把連續的數字接成同一個 token", () => {
    expect(tokenize("12+3")).toEqual([
      { kind: "number", text: "12" },
      { kind: "operator", text: "+" },
      { kind: "number", text: "3" },
    ]);
    expect(tokenize("2026")).toEqual([{ kind: "number", text: "2026" }]);
  });

  test("tokenize 認得四種運算子與括號，略過空白", () => {
    expect(tokenize(" ( 1 + 23 ) * 4 ")).toEqual([
      { kind: "paren", text: "(" },
      { kind: "number", text: "1" },
      { kind: "operator", text: "+" },
      { kind: "number", text: "23" },
      { kind: "paren", text: ")" },
      { kind: "operator", text: "*" },
      { kind: "number", text: "4" },
    ]);
    expect(tokenize("8-6/2")).toEqual([
      { kind: "number", text: "8" },
      { kind: "operator", text: "-" },
      { kind: "number", text: "6" },
      { kind: "operator", text: "/" },
      { kind: "number", text: "2" },
    ]);
  });

  test("tokenize 空字串或只有空白時回傳 []", () => {
    expect(tokenize("")).toEqual([]);
    expect(tokenize("   ")).toEqual([]);
  });

  test("tokenize 不檢查順序", () => {
    expect(tokenize("1 2 +")).toEqual([
      { kind: "number", text: "1" },
      { kind: "number", text: "2" },
      { kind: "operator", text: "+" },
    ]);
  });

  test("tokenize 遇到其他字元，丟出含欄位的錯誤（欄從 1 數起）", () => {
    expect(() => tokenize("1 + a")).toThrow("第 5 欄：無法辨識的字元「a」");
    expect(() => tokenize("3；")).toThrow("第 2 欄：無法辨識的字元「；」");
    expect(() => tokenize("1.5")).toThrow("第 2 欄：無法辨識的字元「.」");
    expect(() => tokenize("x")).toThrow("第 1 欄：無法辨識的字元「x」");
  });

  test("countTokens 數出某一種 token 有幾個", () => {
    expect(countTokens("(1 + 2) * 3", "paren")).toBe(2);
    expect(countTokens("(1 + 2) * 3", "number")).toBe(3);
    expect(countTokens("(1 + 2) * 3", "operator")).toBe(2);
    expect(countTokens("100", "number")).toBe(1);
    expect(countTokens("", "operator")).toBe(0);
  });

  test("countTokens 遇到無法辨識的字元，丟出和 tokenize 一樣的錯誤", () => {
    expect(() => countTokens("1 # 2", "number")).toThrow(
      "第 3 欄：無法辨識的字元「#」",
    );
  });
});
