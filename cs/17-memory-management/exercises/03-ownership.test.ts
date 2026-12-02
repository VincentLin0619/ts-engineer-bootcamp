import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Step } from "./03-ownership.ts";

const { checkOwnership, dropOrder } = await loadExercise<
  typeof import("./03-ownership.ts")
>(import.meta.dir, "03-ownership");

describe("練習 03：模擬所有權", () => {
  test("checkOwnership 沒有錯誤時回傳空陣列，有錯誤時回傳訊息", () => {
    const steps: Step[] = [
      { action: "create", name: "a" },
      { action: "use", name: "a" },
      { action: "move", name: "a", to: "b" },
      { action: "use", name: "b" },
      { action: "end", name: "b" },
    ];
    expect(checkOwnership(steps)).toEqual([]);
    expect(checkOwnership([])).toEqual([]);
    expect(checkOwnership([{ action: "use", name: "a" }])).toEqual([
      "第 1 步：找不到變數 a",
    ]);
  });

  test("checkOwnership 抓出使用已經移交的變數", () => {
    const steps: Step[] = [
      { action: "create", name: "a" },
      { action: "move", name: "a", to: "b" },
      { action: "use", name: "a" },
      { action: "move", name: "b", to: "c" },
      { action: "use", name: "b" },
      { action: "use", name: "c" },
    ];
    expect(checkOwnership(steps)).toEqual([
      "第 3 步：a 的值已經移交給 b，不能再使用",
      "第 5 步：b 的值已經移交給 c，不能再使用",
    ]);
  });

  test("checkOwnership 抓出不存在的變數：沒建立過，或已經離開作用域", () => {
    const steps: Step[] = [
      { action: "use", name: "x" },
      { action: "create", name: "a" },
      { action: "end", name: "a" },
      { action: "use", name: "a" },
      { action: "move", name: "a", to: "b" },
      { action: "end", name: "a" },
    ];
    expect(checkOwnership(steps)).toEqual([
      "第 1 步：找不到變數 x",
      "第 4 步：找不到變數 a",
      "第 5 步：找不到變數 a",
      "第 6 步：找不到變數 a",
    ]);
  });

  test("checkOwnership 已經移交的變數可以正常離開作用域，之後就找不到了", () => {
    const steps: Step[] = [
      { action: "create", name: "a" },
      { action: "move", name: "a", to: "b" },
      { action: "end", name: "a" },
      { action: "use", name: "a" },
    ];
    expect(checkOwnership(steps)).toEqual(["第 4 步：找不到變數 a"]);
  });

  test("checkOwnership 出錯的那一步什麼都不改", () => {
    const steps: Step[] = [
      { action: "create", name: "a" },
      { action: "move", name: "a", to: "b" },
      { action: "move", name: "a", to: "c" },
      { action: "use", name: "c" },
      { action: "use", name: "b" },
    ];
    expect(checkOwnership(steps)).toEqual([
      "第 3 步：a 的值已經移交給 b，不能再使用",
      "第 4 步：找不到變數 c",
    ]);
  });

  test("dropOrder 最後依建立的相反順序釋放", () => {
    const steps: Step[] = [
      { action: "create", name: "a" },
      { action: "create", name: "b" },
      { action: "create", name: "c" },
    ];
    expect(dropOrder(steps)).toEqual(["c", "b", "a"]);
    expect(dropOrder([])).toEqual([]);
  });

  test("dropOrder 被移走的不釋放，移交的新變數在移交那一步建立", () => {
    expect(
      dropOrder([
        { action: "create", name: "a" },
        { action: "create", name: "b" },
        { action: "move", name: "a", to: "c" },
      ]),
    ).toEqual(["c", "b"]);
    expect(
      dropOrder([
        { action: "create", name: "s" },
        { action: "move", name: "s", to: "t" },
        { action: "move", name: "t", to: "u" },
      ]),
    ).toEqual(["u"]);
  });

  test("dropOrder 遇到 end 時當場釋放；已經移交的變數 end 時不釋放", () => {
    expect(
      dropOrder([
        { action: "create", name: "a" },
        { action: "create", name: "b" },
        { action: "end", name: "a" },
        { action: "create", name: "c" },
      ]),
    ).toEqual(["a", "c", "b"]);
    expect(
      dropOrder([
        { action: "create", name: "a" },
        { action: "move", name: "a", to: "b" },
        { action: "end", name: "a" },
        { action: "end", name: "b" },
        { action: "create", name: "c" },
      ]),
    ).toEqual(["b", "c"]);
  });

  test("dropOrder 出錯的那一步什麼都不改", () => {
    expect(
      dropOrder([
        { action: "create", name: "a" },
        { action: "move", name: "a", to: "b" },
        { action: "move", name: "a", to: "c" },
        { action: "end", name: "x" },
      ]),
    ).toEqual(["b"]);
  });
});
