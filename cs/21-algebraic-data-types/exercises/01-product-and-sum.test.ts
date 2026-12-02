import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { countChoices, countCombinations, describePayment } = await loadExercise<
  typeof import("./01-product-and-sum.ts")
>(import.meta.dir, "01-product-and-sum");

describe("練習 01：積型別、和型別與 never 檢查", () => {
  test("countCombinations 每一題都要選：數量相乘", () => {
    expect(countCombinations([5, 5])).toBe(25);
    expect(countCombinations([2, 2])).toBe(4);
    expect(countCombinations([2, 3, 4])).toBe(24);
    expect(countCombinations([7])).toBe(7);
  });

  test("countCombinations 沒有任何題目時只有一種：空白的單", () => {
    expect(countCombinations([])).toBe(1);
  });

  test("countChoices 只從其中一組選一個：數量相加", () => {
    expect(countChoices([5, 5])).toBe(10);
    expect(countChoices([1, 1, 1])).toBe(3);
    expect(countChoices([2, 3, 4])).toBe(9);
    expect(countChoices([7])).toBe(7);
  });

  test("countChoices 沒有任何一組時是 0", () => {
    expect(countChoices([])).toBe(0);
  });

  test("describePayment 描述每一種付款方式", () => {
    expect(describePayment({ kind: "cash" })).toBe("現金");
    expect(describePayment({ kind: "card", last4: "1234" })).toBe(
      "信用卡（末四碼 1234）",
    );
    expect(
      describePayment({ kind: "easycard", cardId: "0012345678", balance: 150 }),
    ).toBe("悠遊卡 0012345678（餘額 150 元）");
    expect(
      describePayment({ kind: "easycard", cardId: "9876543210", balance: 0 }),
    ).toBe("悠遊卡 9876543210（餘額 0 元）");
  });

  test("describePayment 用 assertNever 收尾", () => {
    // A real call first, so this test fails until the function works.
    expect(describePayment({ kind: "card", last4: "0000" })).toBe(
      "信用卡（末四碼 0000）",
    );
    expect(String(describePayment)).toContain("assertNever(");
  });
});
