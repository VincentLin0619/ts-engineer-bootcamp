// Day 07, 「strict：tsconfig.json 的嚴格度選項」: reading `todos[0].title`
// with and without the strict options. Without them TypeScript trusts the
// value is there and the program crashes at run time; with them (this
// project) `first.title` is stopped with TS18048 until an `if` checks for
// undefined. The two branches follow the diagram top to bottom.

import type { StoryScene } from "../types.ts";

// Centre x of the two branches and the y of each row in them.
const LEFT = 120;
const RIGHT = 360;
const ROW = [154, 206, 258, 310] as const;

const scene: StoryScene = {
  id: "day07-strict-index",
  title: "todos[0] 一定有值嗎",
  alt: "最上面是 const first = todos[0]，旁邊註明陣列有可能是空的。往下問：嚴格度選項有沒有打開？左邊「沒有」：first 的型別是 Todo，first.title 通過檢查，執行時程式當掉。右邊「有：本專案」：first 的型別是 Todo | undefined，first.title 被 TS18048 擋下，加上 if 檢查 undefined 之後，型別縮小成 Todo，執行時也不會當掉。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "code",
      kind: "pill",
      x: 240,
      y: 28,
      w: 200,
      text: { t: "const first = todos[0]" },
      opacity: 0,
    },
    {
      id: "code-note",
      kind: "label",
      x: 350,
      y: 33,
      size: 13,
      anchor: "start",
      text: { t: "陣列有可能是空的" },
      opacity: 0,
    },
    {
      id: "to-question",
      kind: "arrow",
      x: 240,
      y: 44,
      dx: 0,
      dy: 30,
      opacity: 0,
    },
    {
      id: "question",
      kind: "pill",
      x: 240,
      y: 92,
      w: 156,
      tint: "gold",
      text: { t: "嚴格度選項有沒有打開？" },
      opacity: 0,
    },
    // Left branch: the strict options are off.
    {
      id: "to-off",
      kind: "arrow",
      x: 190,
      y: 108,
      dx: -64,
      dy: 30,
      opacity: 0,
    },
    {
      id: "to-off-label",
      kind: "label",
      x: 118,
      y: 124,
      size: 13,
      anchor: "end",
      text: { t: "沒有" },
      opacity: 0,
    },
    {
      id: "off-type",
      kind: "pill",
      x: LEFT,
      y: ROW[0],
      w: 104,
      text: { t: "first: Todo" },
      opacity: 0,
    },
    {
      id: "off-1",
      kind: "arrow",
      x: LEFT,
      y: ROW[0] + 16,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "off-check",
      kind: "pill",
      x: LEFT,
      y: ROW[1],
      w: 160,
      text: { t: "first.title 通過檢查" },
      opacity: 0,
    },
    {
      id: "off-2",
      kind: "arrow",
      x: LEFT,
      y: ROW[1] + 16,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "off-run",
      kind: "pill",
      x: LEFT,
      y: ROW[2],
      w: 124,
      tint: "love",
      text: { t: "執行時程式當掉" },
      opacity: 0,
    },
    {
      id: "crash",
      kind: "badge",
      glyph: "alert",
      x: 200,
      y: ROW[2],
      opacity: 0,
      scale: 0.6,
    },
    // Right branch: the strict options are on, as in this project.
    {
      id: "to-on",
      kind: "arrow",
      x: 290,
      y: 108,
      dx: 64,
      dy: 30,
      opacity: 0,
    },
    {
      id: "to-on-label",
      kind: "label",
      x: 362,
      y: 124,
      size: 13,
      anchor: "start",
      text: { t: "有：本專案" },
      opacity: 0,
    },
    {
      id: "on-type",
      kind: "pill",
      x: RIGHT,
      y: ROW[0],
      w: 196,
      text: { t: "first: Todo | undefined" },
      opacity: 0,
    },
    {
      id: "on-1",
      kind: "arrow",
      x: RIGHT,
      y: ROW[0] + 16,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "on-check",
      kind: "pill",
      x: RIGHT,
      y: ROW[1],
      w: 196,
      text: { t: "TS18048 擋下 first.title" },
      opacity: 0,
    },
    {
      id: "on-2",
      kind: "arrow",
      x: RIGHT,
      y: ROW[1] + 16,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "on-if",
      kind: "pill",
      x: RIGHT,
      y: ROW[2],
      w: 140,
      text: { t: "if 檢查 undefined" },
      opacity: 0,
    },
    {
      id: "on-3",
      kind: "arrow",
      x: RIGHT,
      y: ROW[2] + 16,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "on-narrow",
      kind: "pill",
      x: RIGHT,
      y: ROW[3],
      w: 156,
      tint: "pine",
      text: { t: "縮小成 Todo，不會當掉" },
      opacity: 0,
    },
    {
      id: "safe",
      kind: "badge",
      glyph: "check",
      x: 454,
      y: ROW[3],
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "用索引取出 `todos[0]`，可是陣列有可能是空的。",
      changes: [
        { actor: "code", opacity: 1 },
        { actor: "code-note", opacity: 1 },
      ],
    },
    {
      caption: "TypeScript 怎麼看 `first`，要看嚴格度選項有沒有打開。",
      changes: [
        { actor: "to-question", opacity: 1 },
        { actor: "question", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "沒有打開：`first` 的型別是 `Todo`，TypeScript 相信一定有值。",
      changes: [
        { actor: "question", tone: "none" },
        { actor: "to-off", opacity: 1, at: "with" },
        { actor: "to-off-label", opacity: 1, at: "with" },
        { actor: "off-type", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "`first.title` 通過檢查，但執行時陣列是空的，程式當掉。",
      changes: [
        { actor: "off-type", tone: "none" },
        { actor: "off-1", opacity: 1, at: "with" },
        { actor: "off-check", opacity: 1, tone: "ok" },
        { actor: "off-2", opacity: 1 },
        { actor: "off-run", opacity: 1, tone: "error" },
        { actor: "crash", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "本專案有打開：`first` 的型別是 `Todo` 或 `undefined`。",
      changes: [
        { actor: "to-on", opacity: 1 },
        { actor: "to-on-label", opacity: 1, at: "with" },
        { actor: "on-type", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "所以 `first.title` 被擋下：`TS18048`，possibly undefined。",
      changes: [
        { actor: "on-type", tone: "none" },
        { actor: "on-1", opacity: 1, at: "with" },
        { actor: "on-check", opacity: 1, tone: "error" },
      ],
    },
    {
      caption:
        "加上 `if` 檢查 `undefined`，型別縮小成 `Todo`，執行時也不會當掉。",
      changes: [
        { actor: "on-2", opacity: 1 },
        { actor: "on-if", opacity: 1, tone: "active" },
        { actor: "on-3", opacity: 1 },
        { actor: "on-narrow", opacity: 1, tone: "ok" },
        { actor: "safe", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "錯誤本來就在：嚴格檢查把發現的時間從執行時提前到寫程式時。",
      focus: ["on-check"],
      changes: [
        { actor: "on-if", tone: "none" },
        { actor: "off-run", pulse: true, at: "with" },
        { actor: "on-check", pulse: true },
      ],
    },
  ],
};

export default scene;
