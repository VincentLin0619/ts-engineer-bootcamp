// Exercise 02: Map and Set.
//
// Replace the `throw new Error(...)` line inside each function with your
// own code, then run: bun test cs/10
//
// Map: new Map<K, V>(), .set(key, value), .get(key) (undefined when the
// key is missing), .has(key), .size
// Set: new Set<T>(), .add(value), .has(value), .size

export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  priority: Priority;
};

// How many times each word appears, as a Map from word to count.
// `get` gives undefined for a word not counted yet: check it with `if`
// before adding one.
// countWords(["tea", "milk", "tea"]) -> Map { "tea" => 2, "milk" => 1 }
// countWords([]) -> an empty Map
export function countWords(words: readonly string[]): Map<string, number> {
  // TODO: one Map, one loop
  throw new Error("TODO：尚未完成 countWords");
}

// The first value that has appeared before, or undefined when every value
// is different. Use a Set to remember the values already seen, so the
// whole array is walked only once.
// firstRepeated(["b", "a", "c", "a", "b"]) -> "a"
//   ("a" is the first value whose second copy turns up)
// firstRepeated(["a", "b"]) -> undefined
export function firstRepeated(values: readonly string[]): string | undefined {
  // TODO: walk once, asking the Set before adding
  throw new Error("TODO：尚未完成 firstRepeated");
}

// A Map from each todo's id to the todo itself, so a todo can be found by
// id in one step instead of walking the array with `find`. Every id is
// different.
// indexById([{ id: 7, ... }, { id: 3, ... }]) -> Map { 7 => ..., 3 => ... }
export function indexById(todos: readonly Todo[]): Map<number, Todo> {
  // TODO: one Map, one loop
  throw new Error("TODO：尚未完成 indexById");
}

// The titles of the todos with these ids, in the order of `ids`. Look each
// id up in `index`; skip an id that is not there.
// titlesOf(index, [3, 99, 7]) -> ["寫作業", "買牛奶"] (99 is skipped)
export function titlesOf(
  index: Map<number, Todo>,
  ids: readonly number[],
): string[] {
  // TODO: get each id, check for undefined, push the title
  throw new Error("TODO：尚未完成 titlesOf");
}
