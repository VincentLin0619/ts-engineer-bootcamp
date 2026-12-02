// Reference solution for exercise 02: Map and Set.

export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  priority: Priority;
};

export function countWords(words: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of words) {
    const current = counts.get(word);
    if (current === undefined) {
      counts.set(word, 1);
    } else {
      counts.set(word, current + 1);
    }
  }
  return counts;
}

export function firstRepeated(values: readonly string[]): string | undefined {
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      return value;
    }
    seen.add(value);
  }
  return undefined;
}

export function indexById(todos: readonly Todo[]): Map<number, Todo> {
  const index = new Map<number, Todo>();
  for (const todo of todos) {
    index.set(todo.id, todo);
  }
  return index;
}

export function titlesOf(
  index: Map<number, Todo>,
  ids: readonly number[],
): string[] {
  const titles: string[] = [];
  for (const id of ids) {
    const todo = index.get(id);
    if (todo !== undefined) {
      titles.push(todo.title);
    }
  }
  return titles;
}
