import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { BTreeNode } from "./03-b-tree.ts";

const { inOrderKeys, rangeCount, search } = await loadExercise<
  typeof import("./03-b-tree.ts")
>(import.meta.dir, "03-b-tree");

function leaf(keys: number[]): BTreeNode {
  return { keys, children: [] };
}

// The tree from the README: three levels, 18 keys.
function buildTree(): BTreeNode {
  return {
    keys: [40],
    children: [
      {
        keys: [15, 30],
        children: [leaf([5, 10]), leaf([20, 25]), leaf([33, 35])],
      },
      {
        keys: [60, 80],
        children: [leaf([45, 50]), leaf([65, 70, 75]), leaf([85, 90])],
      },
    ],
  };
}

const ALL_KEYS = [
  5, 10, 15, 20, 25, 30, 33, 35, 40, 45, 50, 60, 65, 70, 75, 80, 85, 90,
];

describe("練習 03：走一棵 B-tree", () => {
  test("search 找到 key，數出看了幾個節點", () => {
    const tree = buildTree();

    expect(search(tree, 40)).toEqual({ found: true, nodesVisited: 1 });
    expect(search(tree, 15)).toEqual({ found: true, nodesVisited: 2 });
    expect(search(tree, 80)).toEqual({ found: true, nodesVisited: 2 });
    expect(search(tree, 25)).toEqual({ found: true, nodesVisited: 3 });
    expect(search(tree, 5)).toEqual({ found: true, nodesVisited: 3 });
    expect(search(tree, 75)).toEqual({ found: true, nodesVisited: 3 });
    expect(search(tree, 90)).toEqual({ found: true, nodesVisited: 3 });
  });

  test("search 找不到時走到葉節點就停", () => {
    const tree = buildTree();

    expect(search(tree, 42)).toEqual({ found: false, nodesVisited: 3 });
    expect(search(tree, 1)).toEqual({ found: false, nodesVisited: 3 });
    expect(search(tree, 99)).toEqual({ found: false, nodesVisited: 3 });
    expect(search(tree, 31)).toEqual({ found: false, nodesVisited: 3 });
  });

  test("search 只有一個葉節點時", () => {
    expect(search(leaf([1, 2, 3]), 2)).toEqual({
      found: true,
      nodesVisited: 1,
    });
    expect(search(leaf([1, 2, 3]), 4)).toEqual({
      found: false,
      nodesVisited: 1,
    });
    expect(search(leaf([]), 7)).toEqual({ found: false, nodesVisited: 1 });
  });

  test("inOrderKeys 由小到大列出每一個 key", () => {
    expect(inOrderKeys(buildTree())).toEqual(ALL_KEYS);
    expect(inOrderKeys(leaf([3, 8]))).toEqual([3, 8]);
    expect(inOrderKeys(leaf([]))).toEqual([]);
  });

  test("inOrderKeys 不改動傳進來的樹", () => {
    const tree = buildTree();
    const result = inOrderKeys(tree);
    result.push(999);

    expect(tree).toEqual(buildTree());
    const single = leaf([3, 8]);
    inOrderKeys(single).push(999);
    expect(single).toEqual(leaf([3, 8]));
  });

  test("rangeCount 數出 low 到 high 之間（含兩端）有幾個 key", () => {
    const tree = buildTree();

    expect(rangeCount(tree, 20, 60)).toBe(9);
    expect(rangeCount(tree, 0, 100)).toBe(18);
    expect(rangeCount(tree, 70, 70)).toBe(1);
    expect(rangeCount(tree, 36, 39)).toBe(0);
    expect(rangeCount(tree, 41, 44)).toBe(0);
    expect(rangeCount(tree, 60, 20)).toBe(0);
    expect(rangeCount(leaf([]), 0, 100)).toBe(0);
  });

  test("search 與 rangeCount 不改動傳進來的樹", () => {
    const tree = buildTree();
    search(tree, 25);
    search(tree, 42);
    rangeCount(tree, 20, 60);

    expect(tree).toEqual(buildTree());
  });
});
