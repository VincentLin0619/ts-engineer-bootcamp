import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { HeapObject } from "./02-garbage-collector.ts";

const { collectGarbage, reachable, referenceCounts } = await loadExercise<
  typeof import("./02-garbage-collector.ts")
>(import.meta.dir, "02-garbage-collector");

// a -> b, b -> c, c -> (nothing), d -> a
const chain = (): HeapObject[] => [
  { id: "a", refs: ["b"] },
  { id: "b", refs: ["c"] },
  { id: "c", refs: [] },
  { id: "d", refs: ["a"] },
];

// root -> x, x -> y, x -> z, y -> z; p <-> q is a cycle nobody reaches
const withCycle = (): HeapObject[] => [
  { id: "p", refs: ["q"] },
  { id: "root", refs: ["x"] },
  { id: "x", refs: ["y", "z"] },
  { id: "q", refs: ["p"] },
  { id: "y", refs: ["z"] },
  { id: "z", refs: [] },
];

describe("練習 02：標記清除與參考計數", () => {
  test("reachable 從根出發，依第一次走到的順序；沒有根時回傳空陣列", () => {
    expect(reachable(chain(), ["a"])).toEqual(["a", "b", "c"]);
    expect(reachable(chain(), [])).toEqual([]);
    expect(reachable([], ["a"])).toEqual([]);
    expect(reachable(chain(), ["d"])).toEqual(["d", "a", "b", "c"]);
    expect(reachable(chain(), ["c"])).toEqual(["c"]);
    expect(reachable(withCycle(), ["root"])).toEqual(["root", "x", "y", "z"]);
  });

  test("reachable 先放所有的根，再一層一層往外走", () => {
    const objects: HeapObject[] = [
      { id: "a", refs: ["c"] },
      { id: "b", refs: ["d"] },
      { id: "c", refs: [] },
      { id: "d", refs: [] },
    ];
    expect(reachable(objects, ["a", "b"])).toEqual(["a", "b", "c", "d"]);
  });

  test("reachable 每個 id 只出現一次：重複的根、指回自己、互相指", () => {
    const objects: HeapObject[] = [
      { id: "a", refs: ["a", "b"] },
      { id: "b", refs: ["a"] },
    ];
    expect(reachable(objects, ["a", "a", "b"])).toEqual(["a", "b"]);
    expect(reachable(withCycle(), ["p"])).toEqual(["p", "q"]);
  });

  test("reachable 略過不屬於任何物件的 id", () => {
    const objects: HeapObject[] = [
      { id: "a", refs: ["ghost", "b"] },
      { id: "b", refs: [] },
    ];
    expect(reachable(objects, ["nobody", "a"])).toEqual(["a", "b"]);
  });

  test("collectGarbage 留下走得到的物件，回收其他的", () => {
    const objects = withCycle();
    const result = collectGarbage(objects, ["root"]);
    expect(result.alive.map((object) => object.id)).toEqual([
      "root",
      "x",
      "y",
      "z",
    ]);
    expect(result.collected).toEqual(["p", "q"]);
    expect(result.alive[0]).toEqual({ id: "root", refs: ["x"] });
  });

  test("collectGarbage 沒有根時全部回收；全部走得到時一個都不收", () => {
    expect(collectGarbage(chain(), [])).toEqual({
      alive: [],
      collected: ["a", "b", "c", "d"],
    });
    expect(collectGarbage(chain(), ["d"]).collected).toEqual([]);
    expect(collectGarbage([], ["a"])).toEqual({ alive: [], collected: [] });
  });

  test("collectGarbage 不改動傳進來的陣列", () => {
    const objects = withCycle();
    const roots = ["root"];
    expect(collectGarbage(objects, roots).collected).toEqual(["p", "q"]);
    expect(objects).toEqual(withCycle());
    expect(roots).toEqual(["root"]);
  });

  test("referenceCounts 數出每個物件被幾個 refs 指著", () => {
    expect(referenceCounts(chain())).toEqual(
      new Map([
        ["a", 1],
        ["b", 1],
        ["c", 1],
        ["d", 0],
      ]),
    );
    const objects: HeapObject[] = [
      { id: "a", refs: ["a", "b"] },
      { id: "b", refs: ["ghost"] },
      { id: "c", refs: ["b"] },
    ];
    expect(referenceCounts(objects)).toEqual(
      new Map([
        ["a", 1],
        ["b", 2],
        ["c", 0],
      ]),
    );
    expect(referenceCounts([])).toEqual(new Map());
  });

  test("循環參考：計數永遠不是 0，標記清除卻收得掉", () => {
    const objects = withCycle();
    const counts = referenceCounts(objects);
    expect(counts.get("p")).toBe(1);
    expect(counts.get("q")).toBe(1);
    expect(counts.get("root")).toBe(0);
    expect(collectGarbage(objects, ["root"]).collected).toEqual(["p", "q"]);
    expect(objects).toEqual(withCycle());
  });
});
