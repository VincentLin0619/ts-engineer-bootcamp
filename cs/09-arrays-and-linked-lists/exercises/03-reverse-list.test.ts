import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { ListNode } from "./03-reverse-list.ts";

const { insertAfter, reverseList } = await loadExercise<
  typeof import("./03-reverse-list.ts")
>(import.meta.dir, "03-reverse-list");

// Small helpers written here, so the tests do not depend on exercise 02.
const build = (values: string[]): ListNode | null => {
  let head: ListNode | null = null;
  for (const value of values.toReversed()) {
    head = { value, next: head };
  }
  return head;
};
const read = (head: ListNode | null): string[] => {
  const values: string[] = [];
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value);
  }
  return values;
};

describe("練習 03：反轉與中間插入", () => {
  test("reverseList 做出順序相反的新串列", () => {
    expect(read(reverseList(build(["甲", "乙", "丙"])))).toEqual([
      "丙",
      "乙",
      "甲",
    ]);
    expect(read(reverseList(build(["甲"])))).toEqual(["甲"]);
    expect(reverseList(null)).toBeNull();
  });

  test("reverseList 不會改動原本的串列", () => {
    const list = build(["甲", "乙", "丙"]);
    reverseList(list);
    expect(read(list)).toEqual(["甲", "乙", "丙"]);
  });

  test("insertAfter 把新節點接在指定節點後面", () => {
    const third: ListNode = { value: "丙", next: null };
    const second: ListNode = { value: "乙", next: third };
    const head: ListNode = { value: "甲", next: second };
    insertAfter(second, "新");
    expect(read(head)).toEqual(["甲", "乙", "新", "丙"]);
    expect(second.next?.next).toBe(third);
  });

  test("insertAfter 也能接在最後一個節點後面", () => {
    const only: ListNode = { value: "甲", next: null };
    insertAfter(only, "乙");
    expect(read(only)).toEqual(["甲", "乙"]);
  });
});
