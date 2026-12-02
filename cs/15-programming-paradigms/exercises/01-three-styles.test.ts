import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";
import type { Todo } from "./01-three-styles.ts";

const { completeTodo, sumOfEvenSquaresChain, sumOfEvenSquaresLoop } =
  await loadExercise<typeof import("./01-three-styles.ts")>(
    import.meta.dir,
    "01-three-styles",
  );

// Source text checks: which style each function is written in.
const usesLoop = (fn: (...args: never[]) => unknown): boolean =>
  /\b(for|while)\s*\(/.test(String(fn));
const uses = (fn: (...args: never[]) => unknown, method: string): boolean =>
  String(fn).includes(`.${method}(`);

const cases = [
  { values: [1, 2, 3, 4], expected: 20 },
  { values: [-2, 5, 6], expected: 40 },
  { values: [0, 10], expected: 100 },
  { values: [1, 3, 5], expected: 0 },
  { values: [], expected: 0 },
];

function makeTodos(): Todo[] {
  return [
    { id: 1, title: "買牛奶", done: false, priority: "high" },
    { id: 2, title: "寫作業", done: false, priority: "medium" },
    { id: 3, title: "運動", done: true, priority: "low" },
  ];
}

describe("練習 01：同一件事三種寫法", () => {
  test("sumOfEvenSquaresLoop 算出偶數平方的總和", () => {
    for (const { values, expected } of cases) {
      expect(sumOfEvenSquaresLoop(values)).toBe(expected);
    }
  });

  test("sumOfEvenSquaresLoop 用迴圈，不用 map、filter、reduce", () => {
    expect(sumOfEvenSquaresLoop([2])).toBe(4);
    expect(usesLoop(sumOfEvenSquaresLoop)).toBe(true);
    expect(uses(sumOfEvenSquaresLoop, "map")).toBe(false);
    expect(uses(sumOfEvenSquaresLoop, "filter")).toBe(false);
    expect(uses(sumOfEvenSquaresLoop, "reduce")).toBe(false);
  });

  test("sumOfEvenSquaresChain 算出一樣的答案", () => {
    for (const { values, expected } of cases) {
      expect(sumOfEvenSquaresChain(values)).toBe(expected);
    }
  });

  test("sumOfEvenSquaresChain 用 filter、map、reduce，不用迴圈", () => {
    expect(sumOfEvenSquaresChain([2])).toBe(4);
    expect(uses(sumOfEvenSquaresChain, "filter")).toBe(true);
    expect(uses(sumOfEvenSquaresChain, "map")).toBe(true);
    expect(uses(sumOfEvenSquaresChain, "reduce")).toBe(true);
    expect(usesLoop(sumOfEvenSquaresChain)).toBe(false);
  });

  test("兩種寫法都不改動傳進來的陣列", () => {
    const values = [4, 1, 2];
    expect(sumOfEvenSquaresLoop(values)).toBe(20);
    expect(sumOfEvenSquaresChain(values)).toBe(20);
    expect(values).toEqual([4, 1, 2]);
  });

  test("completeTodo 把指定 id 的那一筆標成完成，其他照原樣", () => {
    const result = completeTodo(makeTodos(), 2);
    expect(result).toEqual([
      { id: 1, title: "買牛奶", done: false, priority: "high" },
      { id: 2, title: "寫作業", done: true, priority: "medium" },
      { id: 3, title: "運動", done: true, priority: "low" },
    ]);
    expect(completeTodo(makeTodos(), 3)).toEqual(makeTodos());
  });

  test("completeTodo 是純函式：不改動原本的陣列和物件", () => {
    const todos = makeTodos();
    const second = todos[1];
    const result = completeTodo(todos, 2);
    expect(result).not.toBe(todos);
    expect(todos).toEqual(makeTodos());
    expect(second?.done).toBe(false);
    expect(completeTodo(todos, 2)).toEqual(result);
  });

  test("completeTodo 找不到 id 時回傳內容相同的新陣列", () => {
    const todos = makeTodos();
    const result = completeTodo(todos, 99);
    expect(result).toEqual(makeTodos());
    expect(result).not.toBe(todos);
    expect(completeTodo([], 1)).toEqual([]);
  });
});
