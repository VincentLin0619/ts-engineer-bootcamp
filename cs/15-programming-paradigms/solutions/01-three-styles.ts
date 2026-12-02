// Reference solution for exercise 01: the same job in three styles.

export function sumOfEvenSquaresLoop(values: readonly number[]): number {
  let total = 0;
  for (const value of values) {
    if (value % 2 === 0) {
      total = total + value * value;
    }
  }
  return total;
}

export function sumOfEvenSquaresChain(values: readonly number[]): number {
  return values
    .filter((value) => value % 2 === 0)
    .map((value) => value * value)
    .reduce((total, square) => total + square, 0);
}

export type Priority = "low" | "medium" | "high";

export type Todo = {
  id: number;
  title: string;
  done: boolean;
  priority: Priority;
};

export function completeTodo(todos: readonly Todo[], id: number): Todo[] {
  // map always builds a new array; spread builds a new object for the one
  // todo that changes, and every other todo is passed along as it is.
  return todos.map((todo) => (todo.id === id ? { ...todo, done: true } : todo));
}
