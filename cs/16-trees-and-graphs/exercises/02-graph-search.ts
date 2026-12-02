// Exercise 02: a metro map, breadth-first search and depth-first search.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/16
//
// A graph is stored as an adjacency list: a Map from each station to the
// list of stations right next to it. `graph.get(station)` gives that list,
// or undefined when the station is not in the map: treat that as a station
// with no neighbors. None of these functions change what is passed in.

export type Edge = { from: string; to: string };
export type Graph = Map<string, string[]>;

// Build an undirected graph from `edges`: for each edge, `to` goes into the
// list of `from`, and `from` goes into the list of `to`. Every station in
// an edge becomes a key. Each list keeps its stations in the order they
// were first added, and never holds the same station twice (an edge given
// again, or given backwards, adds nothing). You can check with `some`
// (Day 04) whether a list already holds a station. No edges give an empty
// Map.
// buildGraph([{ from: "中山", to: "台北車站" }, { from: "台北車站", to: "西門" }])
//   -> 中山: ["台北車站"], 台北車站: ["中山", "西門"], 西門: ["台北車站"]
export function buildGraph(edges: readonly Edge[]): Graph {
  // TODO: add each edge in both directions, without repeats
  throw new Error("TODO：尚未完成 buildGraph");
}

// Breadth-first search: the fewest stops from `start` to `goal`, that is,
// how many edges the shortest route uses. Return 0 when start and goal are
// the same station, even a station that is not in the graph. Return -1 when
// goal cannot be reached, which is also the case when start is not in the
// graph (and is not the same station as goal).
// Use a queue with a head index, as in CS 11: an array plus a `head`
// number. Do not use `shift`: the test checks this. Each item in the queue
// can be an object { station, stops }. Use a Set of stations already put
// into the queue: add start to it at the beginning, and add every station
// when you put it into the queue, so no station goes in twice. Take items out from the
// front: when the station is goal, return its stops; otherwise put each
// neighbor that is not in the Set into the queue, with stops + 1. The queue
// item read by index may be undefined: check it with `if` before using it.
// For the map in the README:
// fewestStops(graph, "善導寺", "小南門") -> 3
// fewestStops(graph, "善導寺", "善導寺") -> 0
export function fewestStops(graph: Graph, start: string, goal: string): number {
  // TODO: a queue, a head index and a Set of stations already queued
  throw new Error("TODO：尚未完成 fewestStops");
}

// Depth-first search: every station you can reach from `start`, in the
// order you first get there. `start` is always first, and every station
// appears once. From each station, go through its list in order; for each
// station on the list that you have not been to yet, go there right away,
// and finish everything you can reach from it before you try the next
// station on the list. Only follow the lists: when A lists B but B does
// not list A, you can go from A to B but not back. When start is not in
// the graph, return [start].
// A recursive helper function (CS 08) that takes the graph, a station, a
// Set of stations already visited and the result array fits this well.
// For the map in the README:
// reachableFrom(graph, "台大醫院") -> ["台大醫院", "台北車站", "中山",
//   "北門", "西門", "小南門", "中正紀念堂", "善導寺"]
export function reachableFrom(graph: Graph, start: string): string[] {
  // TODO: go deep first, then come back and try the next neighbor
  throw new Error("TODO：尚未完成 reachableFrom");
}
