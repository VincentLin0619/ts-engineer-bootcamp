import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Folder } from "./03-folder-tree.ts";

const { countFiles, levels, listPaths } = await loadExercise<
  typeof import("./03-folder-tree.ts")
>(import.meta.dir, "03-folder-tree");

const leaf = (name: string): Folder => ({ name, children: [] });

// amy's home folder from the README.
const amy = (): Folder => ({
  name: "amy",
  children: [
    { name: "Desktop", children: [leaf("notes.txt"), leaf("todo.txt")] },
    { name: "Downloads", children: [leaf("photo.jpg")] },
    {
      name: "Documents",
      children: [{ name: "taxes", children: [leaf("2025.pdf")] }],
    },
  ],
});

describe("練習 03：走過資料夾樹", () => {
  test("listPaths 前序列出每個節點的路徑", () => {
    expect(listPaths(amy())).toEqual([
      "amy",
      "amy/Desktop",
      "amy/Desktop/notes.txt",
      "amy/Desktop/todo.txt",
      "amy/Downloads",
      "amy/Downloads/photo.jpg",
      "amy/Documents",
      "amy/Documents/taxes",
      "amy/Documents/taxes/2025.pdf",
    ]);
  });

  test("listPaths 只有根的時候", () => {
    expect(listPaths(leaf("amy"))).toEqual(["amy"]);
  });

  test("levels 一層一個陣列，每層由左到右", () => {
    expect(levels(amy())).toEqual([
      ["amy"],
      ["Desktop", "Downloads", "Documents"],
      ["notes.txt", "todo.txt", "photo.jpg", "taxes"],
      ["2025.pdf"],
    ]);
    expect(levels(leaf("amy"))).toEqual([["amy"]]);
  });

  test("countFiles 數出沒有 children 的節點", () => {
    expect(countFiles(amy())).toBe(4);
    expect(countFiles(leaf("amy"))).toBe(1);
    expect(
      countFiles({
        name: "amy",
        children: [leaf("Desktop"), leaf("Downloads")],
      }),
    ).toBe(2);
  });

  test("三個函式都不改動傳進來的樹", () => {
    const tree = amy();
    expect(listPaths(tree)).toHaveLength(9);
    expect(levels(tree)).toHaveLength(4);
    expect(countFiles(tree)).toBe(4);
    expect(tree).toEqual(amy());
  });
});
