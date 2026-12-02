import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const {
  estimateSteps,
  growthFactor,
  snippetA,
  snippetB,
  snippetC,
  snippetD,
  snippetE,
  snippetF,
  snippetG,
} = await loadExercise<typeof import("./02-big-o.ts")>(
  import.meta.dir,
  "02-big-o",
);

describe("練習 02：Big-O", () => {
  test("片段 A：用索引取一格", () => {
    expect(snippetA()).toBe("O(1)");
  });

  test("片段 B：一個迴圈", () => {
    expect(snippetB()).toBe("O(n)");
  });

  test("片段 C：迴圈裡面還有迴圈", () => {
    expect(snippetC()).toBe("O(n²)");
  });

  test("片段 D：每一圈折半", () => {
    expect(snippetD()).toBe("O(log n)");
  });

  test("片段 E：兩個迴圈一前一後，常數不計", () => {
    expect(snippetE()).toBe("O(n)");
  });

  test("片段 F：find 是藏在迴圈裡的迴圈", () => {
    expect(snippetF()).toBe("O(n²)");
  });

  test("片段 G：圈數固定，和資料量無關", () => {
    expect(snippetG()).toBe("O(1)");
  });

  test("estimateSteps 估算步驟數", () => {
    expect(estimateSteps("O(1)", 1000)).toBe(1);
    expect(estimateSteps("O(log n)", 1024)).toBe(10);
    expect(estimateSteps("O(n)", 1000)).toBe(1000);
    expect(estimateSteps("O(n²)", 1000)).toBe(1_000_000);
  });

  test("growthFactor 算出資料變大時步驟變幾倍", () => {
    expect(growthFactor("O(1)", 1000, 2000)).toBe(1);
    expect(growthFactor("O(n)", 1000, 2000)).toBe(2);
    expect(growthFactor("O(n²)", 1000, 2000)).toBe(4);
    expect(growthFactor("O(n²)", 100, 1000)).toBe(100);
    expect(growthFactor("O(log n)", 1024, 1_048_576)).toBe(2);
  });
});
