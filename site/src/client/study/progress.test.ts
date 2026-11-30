import { describe, expect, test } from "bun:test";
import { requiredExercisesPassed } from "./progress.ts";

const files = ["day-03/a.ts", "day-03/b.ts", "day-03/c.ts"];
const optional = new Set(["day-03/c.ts"]);

describe("requiredExercisesPassed", () => {
  test("is true when every required exercise has passed", () => {
    const passed = new Set(["day-03/a.ts", "day-03/b.ts"]);
    expect(requiredExercisesPassed(files, optional, passed)).toBe(true);
  });

  test("is false while a required exercise has not passed", () => {
    const passed = new Set(["day-03/a.ts", "day-03/c.ts"]);
    expect(requiredExercisesPassed(files, optional, passed)).toBe(false);
  });

  test("does not wait for the optional exercise", () => {
    const passed = new Set(["day-03/a.ts", "day-03/b.ts"]);
    expect(passed.has("day-03/c.ts")).toBe(false);
    expect(requiredExercisesPassed(files, optional, passed)).toBe(true);
  });

  test("is false for a page without exercises", () => {
    expect(requiredExercisesPassed([], new Set(), new Set())).toBe(false);
  });

  test("needs every exercise when all of them are optional", () => {
    const all = new Set(files);
    expect(requiredExercisesPassed(files, all, new Set(["day-03/a.ts"]))).toBe(
      false,
    );
    expect(requiredExercisesPassed(files, all, all)).toBe(true);
  });
});
