// Reference solution for exercise 02: a metro map, breadth-first search and
// depth-first search.

export type Edge = { from: string; to: string };
export type Graph = Map<string, string[]>;

function addNeighbor(graph: Graph, station: string, neighbor: string): void {
  const list = graph.get(station);
  if (list === undefined) {
    graph.set(station, [neighbor]);
  } else if (!list.some((name) => name === neighbor)) {
    list.push(neighbor);
  }
}

export function buildGraph(edges: readonly Edge[]): Graph {
  const graph = new Map<string, string[]>();
  for (const edge of edges) {
    addNeighbor(graph, edge.from, edge.to);
    addNeighbor(graph, edge.to, edge.from);
  }
  return graph;
}

export function fewestStops(graph: Graph, start: string, goal: string): number {
  const queue: { station: string; stops: number }[] = [
    { station: start, stops: 0 },
  ];
  let head = 0;
  const queued = new Set<string>();
  queued.add(start);
  while (head < queue.length) {
    const current = queue[head];
    head = head + 1;
    if (current !== undefined) {
      if (current.station === goal) {
        return current.stops;
      }
      const neighbors = graph.get(current.station);
      if (neighbors !== undefined) {
        for (const next of neighbors) {
          if (!queued.has(next)) {
            queued.add(next);
            queue.push({ station: next, stops: current.stops + 1 });
          }
        }
      }
    }
  }
  return -1;
}

function visit(
  graph: Graph,
  station: string,
  visited: Set<string>,
  order: string[],
): void {
  visited.add(station);
  order.push(station);
  const neighbors = graph.get(station);
  if (neighbors !== undefined) {
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visit(graph, next, visited, order);
      }
    }
  }
}

export function reachableFrom(graph: Graph, start: string): string[] {
  const order: string[] = [];
  visit(graph, start, new Set<string>(), order);
  return order;
}
