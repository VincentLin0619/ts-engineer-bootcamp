import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Result } from "./02-option-and-result.ts";

const { collectResults, findFirst, mapOption, parseQuantity, unwrapOr } =
  await loadExercise<typeof import("./02-option-and-result.ts")>(
    import.meta.dir,
    "02-option-and-result",
  );

describe("練習 02：Option 與 Result", () => {
  test("findFirst 回傳第一個符合條件的值", () => {
    expect(findFirst([3, 8, 12], (value) => value > 5)).toEqual({
      kind: "some",
      value: 8,
    });
    expect(findFirst(["紅茶", "綠茶"], (drink) => drink === "綠茶")).toEqual({
      kind: "some",
      value: "綠茶",
    });
  });

  test("findFirst 找不到或空陣列時回傳 none", () => {
    expect(findFirst([3, 4], (value) => value > 5)).toEqual({ kind: "none" });
    expect(findFirst([], (value: number) => value > 5)).toEqual({
      kind: "none",
    });
  });

  test("findFirst 找到的值本身是 undefined，也是 some", () => {
    const answers: (number | undefined)[] = [3, undefined, 5];
    expect(findFirst(answers, (answer) => answer === undefined)).toEqual({
      kind: "some",
      value: undefined,
    });
    expect(findFirst(answers, (answer) => answer === 99)).toEqual({
      kind: "none",
    });
  });

  test("mapOption 換掉 some 裡的值", () => {
    expect(
      mapOption({ kind: "some", value: 4 }, (value) => value * 10),
    ).toEqual({ kind: "some", value: 40 });
    expect(
      mapOption({ kind: "some", value: "珍珠" }, (topping) => topping.length),
    ).toEqual({ kind: "some", value: 2 });
  });

  test("mapOption 遇到 none 時回傳 none，而且不呼叫 fn", () => {
    let calls = 0;
    const timesTen = (value: number): number => {
      calls++;
      return value * 10;
    };
    expect(mapOption({ kind: "some", value: 1 }, timesTen)).toEqual({
      kind: "some",
      value: 10,
    });
    expect(calls).toBe(1);
    expect(mapOption({ kind: "none" }, timesTen)).toEqual({ kind: "none" });
    expect(calls).toBe(1);
  });

  test("unwrapOr 有值就拿值，沒有就用 fallback", () => {
    expect(unwrapOr({ kind: "some", value: 4 }, 0)).toBe(4);
    expect(unwrapOr({ kind: "some", value: 0 }, 99)).toBe(0);
    expect(unwrapOr({ kind: "none" }, 0)).toBe(0);
    expect(unwrapOr({ kind: "none" }, "（無）")).toBe("（無）");
  });

  test("parseQuantity 接受 1 到 20 的整數，前後空白不影響", () => {
    expect(parseQuantity("3")).toEqual({ ok: true, value: 3 });
    expect(parseQuantity(" 3 ")).toEqual({ ok: true, value: 3 });
    expect(parseQuantity("1")).toEqual({ ok: true, value: 1 });
    expect(parseQuantity("20")).toEqual({ ok: true, value: 20 });
  });

  test("parseQuantity 依序檢查四條規則，回傳第一個失敗", () => {
    expect(parseQuantity("")).toEqual({ ok: false, error: "請輸入數量" });
    expect(parseQuantity("   ")).toEqual({ ok: false, error: "請輸入數量" });
    expect(parseQuantity("abc")).toEqual({
      ok: false,
      error: "「abc」不是整數",
    });
    expect(parseQuantity(" 2.5 ")).toEqual({
      ok: false,
      error: "「2.5」不是整數",
    });
    expect(parseQuantity("-1.5")).toEqual({
      ok: false,
      error: "「-1.5」不是整數",
    });
    expect(parseQuantity("0")).toEqual({ ok: false, error: "數量至少 1 杯" });
    expect(parseQuantity("-2")).toEqual({ ok: false, error: "數量至少 1 杯" });
    expect(parseQuantity("21")).toEqual({ ok: false, error: "一次最多 20 杯" });
  });

  test("collectResults 全部成功時，把值依序放進一個陣列", () => {
    expect(
      collectResults([
        { ok: true, value: 2 },
        { ok: true, value: 5 },
      ]),
    ).toEqual({ ok: true, value: [2, 5] });
    expect(collectResults([parseQuantity("1"), parseQuantity("3")])).toEqual({
      ok: true,
      value: [1, 3],
    });
  });

  test("collectResults 空陣列是成功，值是空陣列", () => {
    expect(collectResults([])).toEqual({ ok: true, value: [] });
  });

  test("collectResults 有失敗時回傳第一個失敗", () => {
    const results: Result<number, string>[] = [
      { ok: true, value: 2 },
      { ok: false, error: "A" },
      { ok: false, error: "B" },
    ];
    expect(collectResults(results)).toEqual({ ok: false, error: "A" });
    expect(
      collectResults([
        parseQuantity("2"),
        parseQuantity("x"),
        parseQuantity("0"),
      ]),
    ).toEqual({ ok: false, error: "「x」不是整數" });
  });

  test("collectResults 不改動傳進來的陣列", () => {
    const results: Result<number, string>[] = [
      { ok: true, value: 2 },
      { ok: true, value: 5 },
    ];
    expect(collectResults(results)).toEqual({ ok: true, value: [2, 5] });
    expect(results).toEqual([
      { ok: true, value: 2 },
      { ok: true, value: 5 },
    ]);
  });
});
