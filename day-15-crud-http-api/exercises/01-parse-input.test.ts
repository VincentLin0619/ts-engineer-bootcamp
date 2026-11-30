import { describe, expect, test } from "bun:test";
import { loadExercise } from "../../support/load-exercise.ts";

const { InvalidBodyError, parseNewNote, parseNoteId } = await loadExercise<
  typeof import("./01-parse-input.ts")
>(import.meta.dir, "01-parse-input");

describe("練習 01：檢查外部輸入", () => {
  test("parseNewNote 接受合格的 body", () => {
    expect(parseNewNote({ text: "記得帶傘" })).toEqual({
      text: "記得帶傘",
      pinned: false,
    });
    expect(parseNewNote({ text: "記得帶傘", pinned: true })).toEqual({
      text: "記得帶傘",
      pinned: true,
    });
  });

  test("parseNewNote 拒絕不是物件的 body", () => {
    expect(() => parseNewNote("記得帶傘")).toThrow(InvalidBodyError);
    expect(() => parseNewNote(null)).toThrow("body 必須是 JSON 物件");
    expect(() => parseNewNote(42)).toThrow("body 必須是 JSON 物件");
  });

  test("parseNewNote 拒絕缺少 text 或型別不對的 body", () => {
    expect(() => parseNewNote({})).toThrow(InvalidBodyError);
    expect(() => parseNewNote({ text: 42 })).toThrow("text 必須是文字");
    expect(() => parseNewNote({ title: "記得帶傘" })).toThrow(
      "text 必須是文字",
    );
  });

  test("parseNewNote 拒絕型別不對的 pinned", () => {
    expect(() => parseNewNote({ text: "記得帶傘", pinned: "yes" })).toThrow(
      InvalidBodyError,
    );
    expect(() => parseNewNote({ text: "記得帶傘", pinned: 1 })).toThrow(
      "pinned 必須是 true 或 false",
    );
  });

  test("parseNoteId 把路由參數的文字轉成數字", () => {
    expect(parseNoteId("1")).toBe(1);
    expect(parseNoteId("42")).toBe(42);
  });

  test("parseNoteId 拒絕不是正整數的 id", () => {
    expect(() => parseNoteId("abc")).toThrow(InvalidBodyError);
    expect(() => parseNoteId("0")).toThrow("id 必須是正整數");
    expect(() => parseNoteId("-3")).toThrow("id 必須是正整數");
    expect(() => parseNoteId("1.5")).toThrow("id 必須是正整數");
    expect(() => parseNoteId("")).toThrow("id 必須是正整數");
  });
});
