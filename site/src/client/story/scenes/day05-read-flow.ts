// Day 05, 「4. Read：找不到時回傳 undefined」: the two results of
// findTodoById and what the caller does with them. find compares
// todo.id === id one item at a time: a match returns that Todo, no match at
// all returns undefined, so the caller checks for undefined before using it.

import type { StoryScene } from "../types.ts";

// Centres of the three cells of todos.
const COL = [56, 148, 240] as const;
const ROW_Y = 54;
// Where the magnifier sits: just above a cell, its handle on the cell.
const lensAt = (index: 0 | 1 | 2): { x: number; y: number } => ({
  x: COL[index] - 4,
  y: ROW_Y - 34,
});

const scene: StoryScene = {
  id: "day05-read-flow",
  title: "findTodoById 的兩種結果",
  alt: "上面是陣列 todos（#1、#2、#3）和 find。找 id 2 時放大鏡逐筆比對，比對到 #2，回傳那一筆 Todo；要找的 id 不存在時全部比完都沒有，回傳 undefined。兩條路都交給呼叫的人先檢查是不是 undefined：不是就可以使用 found.title，是就處理找不到的情況。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "todos-label",
      kind: "label",
      x: 12,
      y: 96,
      size: 14,
      anchor: "start",
      text: { t: "陣列 todos" },
    },
    {
      id: "c1",
      kind: "cell",
      x: COL[0],
      y: ROW_Y,
      w: 88,
      tint: "gold",
      text: { v: "#1 買牛奶" },
    },
    {
      id: "c2",
      kind: "cell",
      x: COL[1],
      y: ROW_Y,
      w: 88,
      tint: "gold",
      text: { v: "#2 寫作業" },
    },
    {
      id: "c3",
      kind: "cell",
      x: COL[2],
      y: ROW_Y,
      w: 88,
      tint: "gold",
      text: { v: "#3 倒垃圾" },
    },
    {
      id: "find",
      kind: "box",
      icon: "fn",
      x: 390,
      y: ROW_Y,
      w: 160,
      text: { t: "find 逐筆比對" },
    },
    {
      id: "rule",
      kind: "label",
      x: 390,
      y: 95,
      size: 13,
      mono: true,
      text: { t: "todo.id === id" },
    },
    { id: "lens", kind: "lens", ...lensAt(0), opacity: 0 },
    // The two results of find.
    {
      id: "to-found",
      kind: "arrow",
      x: 334,
      y: 112,
      dx: -148,
      dy: 22,
      text: { t: "比對到了" },
      opacity: 0,
    },
    {
      id: "found",
      kind: "box",
      icon: "cube",
      x: 118,
      y: 160,
      w: 176,
      text: { t: "回傳那一筆 Todo" },
      opacity: 0,
    },
    {
      id: "to-missing",
      kind: "arrow",
      x: 446,
      y: 104,
      dx: 0,
      dy: 30,
      text: { t: "全部比完都沒有" },
      opacity: 0,
    },
    {
      id: "missing",
      kind: "box",
      icon: "contract",
      x: 370,
      y: 160,
      w: 170,
      text: { t: "回傳 undefined" },
      opacity: 0,
    },
    // Both results go to the caller, who checks before using it.
    {
      id: "found-to-check",
      kind: "arrow",
      x: 150,
      y: 186,
      dx: 0,
      dy: 40,
      opacity: 0,
    },
    {
      id: "missing-to-check",
      kind: "arrow",
      x: 330,
      y: 186,
      dx: 0,
      dy: 40,
      opacity: 0,
    },
    {
      id: "check",
      kind: "box",
      icon: "user",
      x: 240,
      y: 252,
      w: 228,
      text: { t: "先檢查是不是 undefined" },
      opacity: 0,
    },
    {
      id: "to-use",
      kind: "arrow",
      x: 150,
      y: 278,
      dx: 0,
      dy: 26,
      text: { t: "不是" },
      opacity: 0,
    },
    {
      id: "use",
      kind: "box",
      icon: "check",
      x: 130,
      y: 330,
      w: 214,
      text: { t: "可以使用 found.title" },
      opacity: 0,
    },
    {
      id: "to-handle",
      kind: "arrow",
      x: 330,
      y: 278,
      dx: 0,
      dy: 26,
      text: { t: "是" },
      opacity: 0,
    },
    {
      id: "handle",
      kind: "box",
      icon: "alert",
      x: 360,
      y: 330,
      w: 180,
      text: { t: "處理找不到的情況" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "找 `id` 為 2：`find` 逐筆比對 `todo.id === id`，#2 相符。",
      focus: ["c1", "c2", "lens"],
      changes: [
        { actor: "lens", opacity: 1 },
        { actor: "c1", tone: "active", at: "with" },
        { actor: "c1", tone: "dim", at: 700 },
        { actor: "lens", ...lensAt(1), dur: 500, at: "with" },
        { actor: "c2", tone: "active" },
        { actor: "c2", tone: "ok", at: 1700 },
      ],
    },
    {
      caption: "比對到了：回傳那一筆 Todo，也就是 #2 寫作業。",
      focus: ["to-found", "found"],
      changes: [
        { actor: "lens", opacity: 0 },
        { actor: "to-found", opacity: 1, tone: "active" },
        { actor: "found", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "要找的 `id` 不存在時：`find` 比完全部，沒有一筆相符。",
      changes: [
        { actor: "to-found", tone: "none" },
        { actor: "found", tone: "none", at: "with" },
        { actor: "c1", tone: "none", at: "with" },
        { actor: "c2", tone: "none", at: "with" },
        { actor: "lens", ...lensAt(0), dur: 10 },
        { actor: "lens", opacity: 1 },
        { actor: "c1", tone: "dim" },
        { actor: "lens", ...lensAt(1), dur: 500 },
        { actor: "c2", tone: "dim" },
        { actor: "lens", ...lensAt(2), dur: 500 },
        { actor: "c3", tone: "dim" },
      ],
    },
    {
      caption: "全部比完都沒有：回傳 `undefined`。",
      changes: [
        { actor: "lens", opacity: 0 },
        { actor: "to-missing", opacity: 1, tone: "active" },
        { actor: "missing", opacity: 1 },
      ],
    },
    {
      caption: "回傳型別是 `Todo | undefined`：呼叫的人要先檢查。",
      changes: [
        { actor: "to-missing", tone: "none" },
        { actor: "found-to-check", opacity: 1, at: "with" },
        { actor: "missing-to-check", opacity: 1, at: "with" },
        { actor: "check", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "不是 `undefined`：可以使用 `found.title`。",
      changes: [
        { actor: "to-use", opacity: 1, tone: "active" },
        { actor: "use", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "是 `undefined`：處理找不到的情況。",
      focus: ["to-handle", "handle"],
      changes: [
        { actor: "to-use", tone: "none" },
        { actor: "to-handle", opacity: 1, tone: "active", at: "with" },
        { actor: "handle", opacity: 1 },
      ],
    },
  ],
};

export default scene;
