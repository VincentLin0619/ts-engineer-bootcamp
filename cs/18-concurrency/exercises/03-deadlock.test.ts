import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../../support/load-exercise.ts";

const { findDeadlock, isSafeOrder } = await loadExercise<
  typeof import("./03-deadlock.ts")
>(import.meta.dir, "03-deadlock");

describe("練習 03：找出死結、檢查拿鎖的順序", () => {
  test("findDeadlock：兩個執行緒互等，從字母最小的開始", () => {
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "A" },
      ]),
    ).toEqual(["A", "B"]);
    expect(
      findDeadlock([
        { thread: "B", waitsFor: "A" },
        { thread: "A", waitsFor: "B" },
      ]),
    ).toEqual(["A", "B"]);
  });

  test("findDeadlock：環上的順序是「誰等誰」的順序", () => {
    expect(
      findDeadlock([
        { thread: "C", waitsFor: "A" },
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "C" },
      ]),
    ).toEqual(["A", "B", "C"]);
    expect(
      findDeadlock([
        { thread: "D", waitsFor: "A" },
        { thread: "A", waitsFor: "C" },
        { thread: "C", waitsFor: "B" },
        { thread: "B", waitsFor: "D" },
      ]),
    ).toEqual(["A", "C", "B", "D"]);
  });

  test("findDeadlock：在等、但不在環上的執行緒不算", () => {
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "C" },
        { thread: "C", waitsFor: "B" },
      ]),
    ).toEqual(["B", "C"]);
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "C" },
        { thread: "D", waitsFor: "C" },
        { thread: "C", waitsFor: "E" },
        { thread: "E", waitsFor: "D" },
      ]),
    ).toEqual(["C", "E", "D"]);
  });

  test("findDeadlock：自己等自己，也是一個環", () => {
    expect(findDeadlock([{ thread: "B", waitsFor: "B" }])).toEqual(["B"]);
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "B" },
      ]),
    ).toEqual(["B"]);
  });

  test("findDeadlock：有環回傳環，沒有環就回傳空陣列", () => {
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "C" },
        { thread: "C", waitsFor: "A" },
      ]),
    ).toEqual(["A", "B", "C"]);
    expect(findDeadlock([])).toEqual([]);
    expect(findDeadlock([{ thread: "A", waitsFor: "B" }])).toEqual([]);
    expect(
      findDeadlock([
        { thread: "A", waitsFor: "B" },
        { thread: "B", waitsFor: "C" },
      ]),
    ).toEqual([]);
  });

  test("isSafeOrder：每個執行緒都依字母順序拿鎖", () => {
    expect(
      isSafeOrder([
        { thread: "A", locks: ["board", "knife"] },
        { thread: "B", locks: ["board", "knife"] },
      ]),
    ).toBe(true);
    expect(
      isSafeOrder([{ thread: "A", locks: ["board", "knife", "pan"] }]),
    ).toBe(true);
    expect(isSafeOrder([{ thread: "A", locks: ["knife", "board"] }])).toBe(
      false,
    );
  });

  test("isSafeOrder：有一個執行緒沒照順序就不安全", () => {
    expect(isSafeOrder([{ thread: "A", locks: ["board", "pan"] }])).toBe(true);
    expect(
      isSafeOrder([
        { thread: "A", locks: ["board", "knife"] },
        { thread: "B", locks: ["knife", "board"] },
      ]),
    ).toBe(false);
    expect(
      isSafeOrder([{ thread: "A", locks: ["board", "pan", "knife"] }]),
    ).toBe(false);
    expect(
      isSafeOrder([
        { thread: "A", locks: ["board", "pan"] },
        { thread: "B", locks: ["pan"] },
        { thread: "C", locks: ["knife", "board"] },
      ]),
    ).toBe(false);
  });

  test("isSafeOrder：同一個鎖拿兩次不安全", () => {
    expect(isSafeOrder([{ thread: "A", locks: ["board", "knife"] }])).toBe(
      true,
    );
    expect(isSafeOrder([{ thread: "A", locks: ["knife", "knife"] }])).toBe(
      false,
    );
  });

  test("isSafeOrder：沒有鎖、只有一個鎖、沒有計畫都安全，順序錯了才不安全", () => {
    expect(isSafeOrder([{ thread: "A", locks: ["pan", "board"] }])).toBe(false);
    expect(
      isSafeOrder([
        { thread: "A", locks: [] },
        { thread: "B", locks: ["pan"] },
      ]),
    ).toBe(true);
    expect(isSafeOrder([])).toBe(true);
  });
});
