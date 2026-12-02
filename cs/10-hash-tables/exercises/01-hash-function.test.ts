import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { charCodeSum, countCollisions, hashText, placeKeys } =
  await loadExercise<typeof import("./01-hash-function.ts")>(
    import.meta.dir,
    "01-hash-function",
  );

describe("練習 01：雜湊函式", () => {
  test("charCodeSum 把每個字的 Unicode 編號加起來", () => {
    expect(charCodeSum("cat")).toBe(312);
    expect(charCodeSum("milk")).toBe(429);
    expect(charCodeSum("A")).toBe(65);
    expect(charCodeSum("王")).toBe(29579);
    expect(charCodeSum("")).toBe(0);
  });

  test("hashText 取總和除以格數的餘數", () => {
    expect(hashText("cat", 10)).toBe(2);
    expect(hashText("milk", 10)).toBe(9);
    expect(hashText("milk", 100)).toBe(29);
    expect(hashText("王小明", 100)).toBe(72);
    expect(hashText("", 10)).toBe(0);
  });

  test("hashText 同一個 key 永遠算出同一格", () => {
    expect(hashText("eggs", 7)).toBe(hashText("eggs", 7));
    expect(hashText("eggs", 7)).toBe(2);
  });

  test("placeKeys 先做好空的格子，再把每個 key 放進它的那一格", () => {
    expect(placeKeys(["cat", "dog", "act"], 5)).toEqual([
      [],
      [],
      ["cat", "act"],
      [],
      ["dog"],
    ]);
    expect(placeKeys(["milk", "eggs"], 10)).toEqual([
      [],
      [],
      ["eggs"],
      [],
      [],
      [],
      [],
      [],
      [],
      ["milk"],
    ]);
  });

  test("placeKeys 沒有 key 時，每一格都是空的", () => {
    expect(placeKeys([], 3)).toEqual([[], [], []]);
  });

  test("countCollisions 數出有幾個 key 落在已經有人的格子", () => {
    expect(countCollisions(["cat", "dog", "act"], 5)).toBe(1);
    expect(countCollisions(["cat", "dog"], 5)).toBe(0);
    expect(countCollisions(["cat", "dog", "act", "tea", "eat"], 10)).toBe(3);
    expect(countCollisions([], 5)).toBe(0);
  });

  test("countCollisions 字一樣、順序不同的 key，櫃子再大也會碰撞", () => {
    expect(countCollisions(["cat", "act", "dog", "god"], 1000)).toBe(2);
  });
});
