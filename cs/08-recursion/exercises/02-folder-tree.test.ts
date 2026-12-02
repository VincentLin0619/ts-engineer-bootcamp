import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Folder } from "./02-folder-tree.ts";

const { countFiles, deepestLevel, totalSize } = await loadExercise<
  typeof import("./02-folder-tree.ts")
>(import.meta.dir, "02-folder-tree");

// amy
// ├─ Desktop     files 4, 12
// ├─ Downloads   files 2400
// └─ Documents   (no files)
//    └─ taxes    files 180, 95
//       └─ receipts  files 30, 30, 30
const receipts: Folder = { name: "receipts", files: [30, 30, 30], folders: [] };
const taxes: Folder = { name: "taxes", files: [180, 95], folders: [receipts] };
const amy: Folder = {
  name: "amy",
  files: [],
  folders: [
    { name: "Desktop", files: [4, 12], folders: [] },
    { name: "Downloads", files: [2400], folders: [] },
    { name: "Documents", files: [], folders: [taxes] },
  ],
};
const empty: Folder = { name: "empty", files: [], folders: [] };

describe("練習 02：資料夾樹", () => {
  test("totalSize 加總每一層的檔案大小", () => {
    expect(totalSize(amy)).toBe(2781);
    expect(totalSize(taxes)).toBe(365);
    expect(totalSize(receipts)).toBe(90);
    expect(totalSize(empty)).toBe(0);
  });

  test("countFiles 數出每一層的檔案", () => {
    expect(countFiles(amy)).toBe(8);
    expect(countFiles(taxes)).toBe(5);
    expect(countFiles(empty)).toBe(0);
  });

  test("deepestLevel 算出最深有幾層", () => {
    expect(deepestLevel(amy)).toBe(4);
    expect(deepestLevel(taxes)).toBe(2);
    expect(deepestLevel(receipts)).toBe(1);
    expect(deepestLevel(empty)).toBe(1);
  });

  test("再深的樹也走得到底", () => {
    let deep: Folder = { name: "level-1", files: [1], folders: [] };
    for (let level = 2; level <= 50; level++) {
      deep = { name: `level-${level}`, files: [1], folders: [deep] };
    }
    expect(deepestLevel(deep)).toBe(50);
    expect(countFiles(deep)).toBe(50);
    expect(totalSize(deep)).toBe(50);
  });
});
