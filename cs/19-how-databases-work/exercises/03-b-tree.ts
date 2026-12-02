// Exercise 03 (extra): walk through a B-tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/19
//
// A B-tree node holds several keys, sorted from small to large, and no key
// appears twice in the tree. A leaf node has no children: `children` is an
// empty array. Any other node with n keys has n + 1 children:
//   children[0]      holds the keys smaller than keys[0]
//   children[i]      holds the keys between keys[i - 1] and keys[i]
//   children[n]      holds the keys larger than keys[n - 1]
// Reading keys[i] or children[i] by index may give undefined: store it in a
// variable and check it with `if (x !== undefined)` before using it.
// None of these functions may change the tree they are given.
//
// The tree used in the examples below (the same one as in the README):
//
//                        [40]
//            ┌─────────────┴─────────────┐
//        [15, 30]                     [60, 80]
//    ┌──────┼──────┐           ┌─────────┼─────────┐
// [5, 10] [20, 25] [33, 35] [45, 50] [65, 70, 75] [85, 90]

export type BTreeNode = { keys: number[]; children: BTreeNode[] };

// Look for `key`, starting at `node`, and count the nodes you look at
// (`node` itself is the first one). In each node, go through its keys from
// left to right:
//   - a key equal to `key`: found, stop here.
//   - the first key larger than `key` at position i: go down into
//     children[i].
//   - no key is larger: go down into the last child.
// When the node is a leaf (no children) and `key` is not in it, stop:
// not found. Use a loop or recursion (CS 08).
// Return { found, nodesVisited }.
// search(tree, 40) -> { found: true, nodesVisited: 1 }
// search(tree, 25) -> { found: true, nodesVisited: 3 }
// search(tree, 42) -> { found: false, nodesVisited: 3 }
// search({ keys: [], children: [] }, 7) -> { found: false, nodesVisited: 1 }
export function search(
  node: BTreeNode,
  key: number,
): { found: boolean; nodesVisited: number } {
  // TODO: walk down one path from the root to a leaf
  throw new Error("TODO：尚未完成 search");
}

// Every key in the tree, from small to large, in a new array. For each
// position i: first all the keys of children[i], then keys[i]; at the end,
// all the keys of the last child. A leaf gives a copy of its own keys.
// Use recursion (CS 08).
// inOrderKeys(tree) -> [5, 10, 15, 20, 25, 30, 33, 35, 40, 45, 50, 60,
//                       65, 70, 75, 80, 85, 90]
// inOrderKeys({ keys: [], children: [] }) -> []
export function inOrderKeys(node: BTreeNode): number[] {
  // TODO: children[0], keys[0], children[1], keys[1], ..., last child
  throw new Error("TODO：尚未完成 inOrderKeys");
}

// How many keys k in the tree have low <= k <= high. When low is larger
// than high, the answer is 0.
// rangeCount(tree, 20, 60) -> 9   (20 25 30 33 35 40 45 50 60)
// rangeCount(tree, 36, 39) -> 0
// rangeCount(tree, 60, 20) -> 0
export function rangeCount(node: BTreeNode, low: number, high: number): number {
  // TODO: count the keys between low and high
  throw new Error("TODO：尚未完成 rangeCount");
}
