import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { EasyCardFunctions } from "./03-closures-and-objects.ts";

const { EasyCard, createEasyCard, memoize } = await loadExercise<
  typeof import("./03-closures-and-objects.ts")
>(import.meta.dir, "03-closures-and-objects");

// Both versions are driven through the same three functions, so one set of
// tests checks both of them.
const versions = [
  {
    name: "class EasyCard",
    make: (initialBalance: number): EasyCardFunctions => {
      const card = new EasyCard(initialBalance);
      return {
        topUp: (amount) => card.topUp(amount),
        pay: (amount) => card.pay(amount),
        balance: () => card.balance,
      };
    },
  },
  {
    name: "createEasyCard",
    make: (initialBalance: number): EasyCardFunctions =>
      createEasyCard(initialBalance),
  },
];

for (const { name, make } of versions) {
  describe(`練習 03：悠遊卡（${name}）`, () => {
    test("一開始的餘額是傳進去的金額", () => {
      expect(make(100).balance()).toBe(100);
      expect(make(0).balance()).toBe(0);
    });

    test("topUp 加值，pay 扣款", () => {
      const card = make(100);
      card.topUp(50);
      card.pay(30);
      expect(card.balance()).toBe(120);
    });

    test("餘額剛好夠時可以付清", () => {
      const card = make(80);
      card.pay(80);
      expect(card.balance()).toBe(0);
    });

    test("餘額不足時丟出「餘額不足」，餘額不變", () => {
      const card = make(120);
      expect(() => card.pay(500)).toThrow("餘額不足");
      expect(card.balance()).toBe(120);
      expect(() => make(0).pay(1)).toThrow("餘額不足");
    });

    test("金額是 0 或負數時丟出「金額必須大於 0」，餘額不變", () => {
      const card = make(100);
      expect(() => card.topUp(0)).toThrow("金額必須大於 0");
      expect(() => card.topUp(-50)).toThrow("金額必須大於 0");
      expect(() => card.pay(0)).toThrow("金額必須大於 0");
      expect(() => card.pay(-50)).toThrow("金額必須大於 0");
      expect(card.balance()).toBe(100);
    });

    test("每張卡的餘額各自獨立", () => {
      const mine = make(100);
      const yours = make(100);
      mine.pay(40);
      yours.topUp(10);
      expect(mine.balance()).toBe(60);
      expect(yours.balance()).toBe(110);
    });
  });
}

describe("練習 03：兩種寫法都把餘額藏起來", () => {
  test("EasyCard 用 #balance 存餘額", () => {
    expect(new EasyCard(10).balance).toBe(10);
    expect(String(EasyCard)).toContain("#balance");
  });

  test("createEasyCard 回傳的物件只有三個函式", () => {
    const card = createEasyCard(10);
    expect(card.balance()).toBe(10);
    expect(Object.keys(card).toSorted()).toEqual(["balance", "pay", "topUp"]);
  });
});

describe("練習 03：memoize", () => {
  test("run 回傳原函式的答案，同一個值只真的算一次", () => {
    let realCalls = 0;
    const square = memoize((value) => {
      realCalls = realCalls + 1;
      return value * value;
    });
    expect(square.calls()).toBe(0);
    expect(square.run(4)).toBe(16);
    expect(square.run(4)).toBe(16);
    expect(square.calls()).toBe(1);
    expect(square.run(5)).toBe(25);
    expect(square.run(4)).toBe(16);
    expect(square.run(5)).toBe(25);
    expect(square.calls()).toBe(2);
    expect(realCalls).toBe(2);
  });

  test("答案是 0 也算記住了", () => {
    const zero = memoize(() => 0);
    expect(zero.run(7)).toBe(0);
    expect(zero.run(7)).toBe(0);
    expect(zero.calls()).toBe(1);
  });

  test("每次 memoize 都有自己的 Map 和次數", () => {
    const first = memoize((value) => value + 1);
    const second = memoize((value) => value + 100);
    expect(first.run(1)).toBe(2);
    expect(second.run(1)).toBe(101);
    expect(first.run(1)).toBe(2);
    expect(first.calls()).toBe(1);
    expect(second.calls()).toBe(1);
  });
});
