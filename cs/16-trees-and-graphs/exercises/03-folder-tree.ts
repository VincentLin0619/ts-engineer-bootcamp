// Exercise 03 (extra practice): walking a folder tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/16
//
// Unlike CS 08's Folder, files and folders are the same kind of node
// here: each node has a name and a list of children. A node may have any
// number of children, not just two. None of these functions change the
// tree passed in.

export type Folder = { name: string; children: Folder[] };

// Every node's path, in pre-order: a node comes before everything inside
// it, and children go in the order of `children`. A path is the names
// from the root down to that node, joined with "/". The root's path is
// just its name.
// For root "amy" with children "Desktop" (with "notes.txt") and
// "Downloads":
// listPaths(amy) -> ["amy", "amy/Desktop", "amy/Desktop/notes.txt",
//   "amy/Downloads"]
export function listPaths(root: Folder): string[] {
  // TODO: this node's name, then the paths inside each child
  throw new Error("TODO：尚未完成 listPaths");
}

// The names level by level, like breadth-first search: one array per
// level, starting with [root.name]. Inside a level, the names go from left
// to right: the children of the first node, then the children of the
// next node, each in the order of `children`.
// Tip: you can handle one whole level at a time. Hold all the nodes of
// this level in an array; collecting their children in order gives the
// next level.
// For the same tree:
// levels(amy) -> [["amy"], ["Desktop", "Downloads"], ["notes.txt"]]
export function levels(root: Folder): string[][] {
  // TODO: this level, then the next one, until a level is empty
  throw new Error("TODO：尚未完成 levels");
}

// How many files there are: in this exercise every node with no children
// counts as a file, so this counts the leaves. A root with no children
// is 1.
// For the same tree: countFiles(amy) -> 2 ("notes.txt" and "Downloads")
export function countFiles(root: Folder): number {
  // TODO: a leaf is 1; otherwise add up the children
  throw new Error("TODO：尚未完成 countFiles");
}
