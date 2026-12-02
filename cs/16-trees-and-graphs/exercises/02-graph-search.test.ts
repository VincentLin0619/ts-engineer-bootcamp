import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Edge, Graph } from "./02-graph-search.ts";

const { buildGraph, fewestStops, reachableFrom } = await loadExercise<
  typeof import("./02-graph-search.ts")
>(import.meta.dir, "02-graph-search");

// The small part of the Taipei metro from the README, in this edge order.
const metroEdges: Edge[] = [
  { from: "中山", to: "台北車站" },
  { from: "台北車站", to: "台大醫院" },
  { from: "台大醫院", to: "中正紀念堂" },
  { from: "西門", to: "台北車站" },
  { from: "台北車站", to: "善導寺" },
  { from: "中正紀念堂", to: "小南門" },
  { from: "小南門", to: "西門" },
  { from: "西門", to: "北門" },
  { from: "北門", to: "中山" },
];

// The same map built by hand, plus a separate piece (動物園 and 木柵) that
// no edge joins to the rest, so search tests do not depend on buildGraph.
const metroGraph = (): Graph => {
  const graph = new Map<string, string[]>();
  graph.set("中山", ["台北車站", "北門"]);
  graph.set("台北車站", ["中山", "台大醫院", "西門", "善導寺"]);
  graph.set("台大醫院", ["台北車站", "中正紀念堂"]);
  graph.set("中正紀念堂", ["台大醫院", "小南門"]);
  graph.set("西門", ["台北車站", "小南門", "北門"]);
  graph.set("善導寺", ["台北車站"]);
  graph.set("小南門", ["中正紀念堂", "西門"]);
  graph.set("北門", ["西門", "中山"]);
  graph.set("動物園", ["木柵"]);
  graph.set("木柵", ["動物園"]);
  return graph;
};

describe("練習 02：捷運路網與搜尋", () => {
  test("buildGraph 做出無向的相鄰串列，依加入的順序；沒有邊時是空的 Map", () => {
    const graph = buildGraph(metroEdges);
    expect(graph.size).toBe(8);
    expect(graph.get("台北車站")).toEqual([
      "中山",
      "台大醫院",
      "西門",
      "善導寺",
    ]);
    expect(graph.get("西門")).toEqual(["台北車站", "小南門", "北門"]);
    expect(graph.get("中山")).toEqual(["台北車站", "北門"]);
    expect(graph.get("善導寺")).toEqual(["台北車站"]);
    expect(graph.get("淡水")).toBeUndefined();
    expect(buildGraph([]).size).toBe(0);
  });

  test("buildGraph 同一條邊重複或反過來寫，不會重複加入", () => {
    const graph = buildGraph([
      { from: "中山", to: "台北車站" },
      { from: "台北車站", to: "中山" },
      { from: "中山", to: "台北車站" },
    ]);
    expect(graph.get("中山")).toEqual(["台北車站"]);
    expect(graph.get("台北車站")).toEqual(["中山"]);
  });

  test("fewestStops 找出最少要坐幾站", () => {
    const graph = metroGraph();
    expect(fewestStops(graph, "善導寺", "小南門")).toBe(3);
    expect(fewestStops(graph, "台北車站", "西門")).toBe(1);
    expect(fewestStops(graph, "中山", "中正紀念堂")).toBe(3);
    expect(fewestStops(graph, "北門", "台大醫院")).toBe(3);
    expect(fewestStops(graph, "小南門", "善導寺")).toBe(3);
  });

  test("fewestStops 同一站是 0", () => {
    expect(fewestStops(metroGraph(), "善導寺", "善導寺")).toBe(0);
    expect(fewestStops(metroGraph(), "淡水", "淡水")).toBe(0);
  });

  test("fewestStops 到不了回傳 -1", () => {
    const graph = metroGraph();
    expect(fewestStops(graph, "善導寺", "動物園")).toBe(-1);
    expect(fewestStops(graph, "淡水", "台北車站")).toBe(-1);
    expect(fewestStops(graph, "台北車站", "淡水")).toBe(-1);
  });

  test("fewestStops 用隊頭索引，不用 shift，也不改動圖", () => {
    const graph = metroGraph();
    expect(fewestStops(graph, "善導寺", "北門")).toBe(3);
    expect(graph).toEqual(metroGraph());
    expect(String(fewestStops)).not.toContain("shift");
  });

  test("reachableFrom 先走到底，再回頭試下一個相鄰站", () => {
    expect(reachableFrom(metroGraph(), "台大醫院")).toEqual([
      "台大醫院",
      "台北車站",
      "中山",
      "北門",
      "西門",
      "小南門",
      "中正紀念堂",
      "善導寺",
    ]);
    expect(reachableFrom(metroGraph(), "善導寺")).toEqual([
      "善導寺",
      "台北車站",
      "中山",
      "北門",
      "西門",
      "小南門",
      "中正紀念堂",
      "台大醫院",
    ]);
  });

  test("reachableFrom 只找得到連在一起的站", () => {
    expect(reachableFrom(metroGraph(), "動物園")).toEqual(["動物園", "木柵"]);
    expect(reachableFrom(metroGraph(), "淡水")).toEqual(["淡水"]);
  });

  test("reachableFrom 只照相鄰串列走：有向的圖不能走回頭", () => {
    // Day 06's todo modules: each file lists the files it imports, in the
    // order of its import lines.
    const imports = new Map<string, string[]>();
    imports.set("cli.ts", ["store.ts", "types.ts"]);
    imports.set("store.ts", ["types.ts", "validation.ts"]);
    imports.set("types.ts", []);
    imports.set("validation.ts", []);
    expect(reachableFrom(imports, "store.ts")).toEqual([
      "store.ts",
      "types.ts",
      "validation.ts",
    ]);
    expect(reachableFrom(imports, "cli.ts")).toEqual([
      "cli.ts",
      "store.ts",
      "types.ts",
      "validation.ts",
    ]);
    expect(reachableFrom(imports, "types.ts")).toEqual(["types.ts"]);
  });

  test("reachableFrom 不改動圖", () => {
    const graph = metroGraph();
    reachableFrom(graph, "中山");
    expect(graph).toEqual(metroGraph());
  });
});
