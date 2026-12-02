// Exercise 02: a folder tree.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/08
//
// A folder holds files and other folders, which hold files and folders
// too, as deep as you like. You cannot know in advance how many levels
// there are, so a fixed number of nested loops cannot walk it. Recursion
// can: handle this folder, and let the same function handle each
// subfolder. A `for...of` loop over `folders` is fine here.

export type Folder = {
  name: string;
  /** Sizes in KB of the files directly inside this folder. */
  files: number[];
  /** The folders directly inside this folder. */
  folders: Folder[];
};

// The total size in KB of every file in this folder and all the folders
// inside it, at any depth.
// For the tree in the test file: totalSize(amy) -> 2781
export function totalSize(folder: Folder): number {
  // TODO: this folder's files, plus totalSize of every subfolder
  throw new Error("TODO：尚未完成 totalSize");
}

// How many files there are in this folder and all the folders inside it.
// For the tree in the test file: countFiles(amy) -> 8
export function countFiles(folder: Folder): number {
  // TODO: this folder's file count, plus countFiles of every subfolder
  throw new Error("TODO：尚未完成 countFiles");
}

// How many levels deep the tree goes. A folder with no folders inside is
// 1 level. Otherwise it is 1 more than its deepest subfolder.
// For the tree in the test file: deepestLevel(amy) -> 4
//   (amy -> Documents -> taxes -> receipts)
export function deepestLevel(folder: Folder): number {
  // TODO: find the deepest subfolder, then add 1
  throw new Error("TODO：尚未完成 deepestLevel");
}
