// Exercise 01: a binary search tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/16
//
// Each node holds a number and up to two children. `undefined` means
// "no child here", and an empty tree is just `undefined`. In a binary
// search tree, every value in a node's left subtree is smaller than the
// node's value, and every value in its right subtree is bigger.

export type TreeNode = {
  value: number;
  left: TreeNode | undefined;
  right: TreeNode | undefined;
};

// Put `value` into the tree and return the root. When `root` is
// undefined, return a new node { value, left: undefined, right: undefined }.
// Otherwise walk down from the root: go left when `value` is smaller than
// the node's value, right when it is bigger, until you reach an empty
// place, and hang a new node there. When `value` is already in the tree,
// change nothing. This function changes the tree passed in, and returns
// the same root object it was given.
// insert(undefined, 50) -> { value: 50, left: undefined, right: undefined }
// insert 30 and then 70 into that tree -> 30 is the root's left child,
//   70 is its right child
export function insert(root: TreeNode | undefined, value: number): TreeNode {
  // TODO: smaller goes left, bigger goes right, the same value stays out
  throw new Error("TODO：尚未完成 insert");
}

// Whether `value` is in the tree. Walk down one path only, choosing left
// or right by comparing with each node's value. For an empty tree, return
// false.
// For the tree 50 (30 (20, 40), 70 (60, 80)):
// contains(tree, 60) -> true, contains(tree, 65) -> false
export function contains(root: TreeNode | undefined, value: number): boolean {
  // TODO: compare, then go left or right
  throw new Error("TODO：尚未完成 contains");
}

// The values in in-order: everything in the left subtree, then the node
// itself, then everything in the right subtree. Write it with recursion
// (CS 08): the test checks that it calls itself. Do not sort: the test
// checks a tree that is not a binary search tree too. For a binary search
// tree, in-order gives the values from small to large. An empty tree
// gives [].
// For the tree 50 (30 (20, 40), 70 (60, 80)):
// inOrder(tree) -> [20, 30, 40, 50, 60, 70, 80]
export function inOrder(root: TreeNode | undefined): number[] {
  // TODO: inOrder of the left subtree, the value, inOrder of the right
  throw new Error("TODO：尚未完成 inOrder");
}

// How many levels the tree has: the number of nodes on the longest path
// from the root down to a leaf. An empty tree is 0 and a single node is 1.
// Otherwise it is 1 more than the taller of the two subtrees. Write it
// with recursion: the test checks that it calls itself.
// For the tree 50 (30 (20, 40), 70 (60, 80)): height(tree) -> 3
export function height(root: TreeNode | undefined): number {
  // TODO: 1 + the taller subtree
  throw new Error("TODO：尚未完成 height");
}
