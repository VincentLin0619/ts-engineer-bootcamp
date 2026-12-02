// Exercise 02: find the garbage, the way a garbage collector does.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/17
//
// Each object in the heap has an `id` and `refs`: the ids of the objects
// it points to. `roots` are the ids the program can reach directly, like
// its variables. Ids in `refs` or `roots` that belong to no object are
// skipped. None of these functions change `objects` or `roots`.
// Looking up an object by id (with `find`, or with a Map you build first)
// gives a value that may be undefined: check it with `if` before you use
// it.

export type HeapObject = { id: string; refs: string[] };

// Mark: the ids of every object that can be reached from the roots by
// following refs, in the order they are first reached. Use a queue:
// first, for each root in order, if it is the id of an object and has not
// been seen yet, mark it as seen and add it to the back of the queue. Then
// take ids from the front of the queue one at a time; for each id in that
// object's refs, in order, if it is the id of an object and has not been
// seen yet, mark it as seen and add it to the back. The answer is the ids
// in the order they were marked as seen. No roots: return [].
// objects: a -> b, b -> c, c -> (nothing), d -> a
// reachable(objects, ["a"]) -> ["a", "b", "c"]
// reachable(objects, ["d"]) -> ["d", "a", "b", "c"]
export function reachable(
  objects: readonly HeapObject[],
  roots: readonly string[],
): string[] {
  // TODO: a queue of ids, and a record of which ids you have seen
  throw new Error("TODO：尚未完成 reachable");
}

// Sweep: split the objects into two groups. `alive` holds the objects that
// can be reached from the roots (the objects themselves, in their order in
// `objects`). `collected` holds the ids of the other objects, in their
// order in `objects`. Use reachable.
// objects: a -> b, b -> (nothing), c -> (nothing); roots ["a"]
// collectGarbage(objects, ["a"])
//   -> { alive: [the a object, the b object], collected: ["c"] }
export function collectGarbage(
  objects: readonly HeapObject[],
  roots: readonly string[],
): { alive: HeapObject[]; collected: string[] } {
  // TODO: call reachable, then go through objects once
  throw new Error("TODO：尚未完成 collectGarbage");
}

// Reference counting: a Map from the id of every object to how many refs
// entries point to it, counting the refs of all objects (an object that
// points to itself counts too). Roots are not counted. An object that no
// refs entry points to has count 0.
// objects: a -> b, b -> (nothing), c -> d, d -> c
// referenceCounts(objects) -> a: 0, b: 1, c: 1, d: 1
// c and d point to each other, so their counts never reach 0, even when no
// root can reach them: reference counting never frees them.
export function referenceCounts(
  objects: readonly HeapObject[],
): Map<string, number> {
  // TODO: start every id at 0, then add 1 for every refs entry
  throw new Error("TODO：尚未完成 referenceCounts");
}
