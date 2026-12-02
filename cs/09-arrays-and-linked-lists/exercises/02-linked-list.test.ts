import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { ListNode } from "./02-linked-list.ts";

const { fromArray, getAt, prepend, size, toArray } = await loadExercise<
  typeof import("./02-linked-list.ts")
>(import.meta.dir, "02-linked-list");

// Built by hand, so these tests do not depend on fromArray.
const third: ListNode = { value: "丙", next: null };
const second: ListNode = { value: "乙", next: third };
const head: ListNode = { value: "甲", next: second };

describe("練習 02：鏈結串列", () => {
  test("size 數出有幾個節點", () => {
    expect(size(head)).toBe(3);
    expect(size(third)).toBe(1);
    expect(size(null)).toBe(0);
  });

  test("toArray 從頭走到尾，取出每個值", () => {
    expect(toArray(head)).toEqual(["甲", "乙", "丙"]);
    expect(toArray(second)).toEqual(["乙", "丙"]);
    expect(toArray(null)).toEqual([]);
  });

  test("getAt 從頭走幾步，取出那個位置的值", () => {
    expect(getAt(head, 0)).toBe("甲");
    expect(getAt(head, 2)).toBe("丙");
    expect(getAt(head, 3)).toBeUndefined();
    expect(getAt(null, 0)).toBeUndefined();
  });

  test("prepend 做一個新節點接在最前面，原本的節點不動", () => {
    const longer = prepend(head, "零");
    expect(longer.value).toBe("零");
    expect(longer.next).toBe(head);
    expect(toArray(head)).toEqual(["甲", "乙", "丙"]);
    expect(prepend(null, "零")).toEqual({ value: "零", next: null });
  });

  test("fromArray 依原本的順序做出鏈結串列", () => {
    expect(fromArray(["甲", "乙", "丙"])).toEqual(head);
    expect(fromArray(["甲"])).toEqual({ value: "甲", next: null });
    expect(fromArray([])).toBeNull();
  });

  test("fromArray 做出來的串列，其他函式都讀得懂", () => {
    const list = fromArray(["一", "二", "三", "四", "五"]);
    expect(size(list)).toBe(5);
    expect(getAt(list, 4)).toBe("五");
    expect(toArray(list)).toEqual(["一", "二", "三", "四", "五"]);
  });
});
