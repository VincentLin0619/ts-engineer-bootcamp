import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { TreeNode } from "./01-binary-search-tree.ts";

const { contains, height, inOrder, insert } = await loadExercise<
  typeof import("./01-binary-search-tree.ts")
>(import.meta.dir, "01-binary-search-tree");

// Builds a node by hand, so each test does not depend on `insert`.
const node = (
  value: number,
  left: TreeNode | undefined = undefined,
  right: TreeNode | undefined = undefined,
): TreeNode => ({ value, left, right });

// 50 (30 (20, 40), 70 (60, 80)): the balanced tree from the README.
const sampleTree = (): TreeNode =>
  node(50, node(30, node(20), node(40)), node(70, node(60), node(80)));

// Source text check: the function calls itself.
const callsItself = (fn: (...args: never[]) => unknown): boolean =>
  String(fn).split(`${fn.name}(`).length - 1 >= 2;

describe("練習 01：二元搜尋樹", () => {
  test("insert 在空樹建立一個新節點", () => {
    expect(insert(undefined, 50)).toEqual(node(50));
  });

  test("insert 小的往左、大的往右", () => {
    const root = insert(undefined, 50);
    for (const value of [30, 70, 20, 40, 60, 80]) {
      insert(root, value);
    }
    expect(root).toEqual(sampleTree());
  });

  test("insert 改動傳進來的樹，回傳同一個根", () => {
    const root = sampleTree();
    expect(insert(root, 65)).toBe(root);
    expect(root.right?.left?.right).toEqual(node(65));
    expect(insert(root, 10)).toBe(root);
    expect(root.left?.left?.left).toEqual(node(10));
  });

  test("insert 遇到已經有的值，樹不變", () => {
    const root = sampleTree();
    expect(insert(root, 40)).toBe(root);
    expect(insert(root, 50)).toBe(root);
    expect(root).toEqual(sampleTree());
  });

  test("contains 找得到與找不到", () => {
    const root = sampleTree();
    for (const value of [50, 30, 70, 20, 40, 60, 80]) {
      expect(contains(root, value)).toBe(true);
    }
    for (const value of [10, 35, 65, 90]) {
      expect(contains(root, value)).toBe(false);
    }
    expect(contains(undefined, 50)).toBe(false);
  });

  test("inOrder 依左子樹、自己、右子樹的順序", () => {
    expect(inOrder(sampleTree())).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(inOrder(node(7))).toEqual([7]);
    expect(inOrder(undefined)).toEqual([]);
    // Not a binary search tree: in-order is still left, self, right.
    expect(inOrder(node(1, node(2, node(4)), node(3)))).toEqual([4, 2, 1, 3]);
  });

  test("inOrder 用遞迴", () => {
    expect(inOrder(node(2, node(1), node(3)))).toEqual([1, 2, 3]);
    expect(callsItself(inOrder)).toBe(true);
  });

  test("height 數出有幾層", () => {
    expect(height(undefined)).toBe(0);
    expect(height(node(50))).toBe(1);
    expect(height(sampleTree())).toBe(3);
    expect(height(node(50, node(30, node(20, node(10))), node(70)))).toBe(4);
    expect(height(node(50, undefined, node(70)))).toBe(2);
  });

  test("height 用遞迴", () => {
    expect(height(node(2, node(1)))).toBe(2);
    expect(callsItself(height)).toBe(true);
  });

  test("依序插入排好的值，樹會排成一條線", () => {
    const root = insert(undefined, 10);
    for (const value of [20, 30, 40, 50]) {
      insert(root, value);
    }
    expect(height(root)).toBe(5);
    expect(root.left).toBeUndefined();
    expect(root.right?.right?.right?.right?.value).toBe(50);
  });
});
