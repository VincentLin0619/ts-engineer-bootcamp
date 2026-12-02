// Reference solution for exercise 02: find the garbage, the way a garbage
// collector does.

export type HeapObject = { id: string; refs: string[] };

export function reachable(
  objects: readonly HeapObject[],
  roots: readonly string[],
): string[] {
  const byId = new Map<string, HeapObject>();
  for (const object of objects) {
    byId.set(object.id, object);
  }
  const seen = new Set<string>();
  // The queue doubles as the answer: ids are added in the order they are
  // first seen, and `head` marks the next one to take out.
  const queue: string[] = [];
  for (const root of roots) {
    if (byId.has(root) && !seen.has(root)) {
      seen.add(root);
      queue.push(root);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const id = queue[head];
    head++;
    if (id !== undefined) {
      const object = byId.get(id);
      if (object !== undefined) {
        for (const ref of object.refs) {
          if (byId.has(ref) && !seen.has(ref)) {
            seen.add(ref);
            queue.push(ref);
          }
        }
      }
    }
  }
  return queue;
}

export function collectGarbage(
  objects: readonly HeapObject[],
  roots: readonly string[],
): { alive: HeapObject[]; collected: string[] } {
  const marked = new Set<string>();
  for (const id of reachable(objects, roots)) {
    marked.add(id);
  }
  const alive: HeapObject[] = [];
  const collected: string[] = [];
  for (const object of objects) {
    if (marked.has(object.id)) {
      alive.push(object);
    } else {
      collected.push(object.id);
    }
  }
  return { alive, collected };
}

export function referenceCounts(
  objects: readonly HeapObject[],
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const object of objects) {
    counts.set(object.id, 0);
  }
  for (const object of objects) {
    for (const ref of object.refs) {
      const count = counts.get(ref);
      if (count !== undefined) {
        counts.set(ref, count + 1);
      }
    }
  }
  return counts;
}
