// Day 04, 「5. 不可變更新」: `map` changing the item with `id` 1. Left, the
// original array `todos`; right, the new array `updated`. Item #1 matches,
// so a new object is made with spread (solid arrow); item #2 does not, so
// the same object goes in as it is (dotted line, like the diagram's dotted
// arrow). Last, `todos` is shown unchanged.

import type { StoryScene } from "../types.ts";

const OLD_X = 100;
const NEW_X = 380;
const ROW = [100, 206] as const;

const scene: StoryScene = {
  id: "day04-immutable-update",
  title: "不可變更新：做出新陣列",
  alt: "左邊是原本的陣列 todos：#1 買牛奶 done: false、#2 寫作業 done: true。右邊是 map 產生的新陣列 updated。#1 的 id 符合，用展開做出新物件，done 變成 true；#2 的 id 不符合，原樣放進新陣列，沿用原本的物件。最後 todos 的內容完全沒有變。",
  floor: null,
  actors: [
    // Left: the original array.
    {
      id: "todos-name",
      kind: "label",
      x: OLD_X,
      y: 22,
      size: 14,
      mono: true,
      text: { t: "todos" },
      opacity: 0,
    },
    {
      id: "todos-note",
      kind: "label",
      x: OLD_X,
      y: 42,
      size: 13,
      text: { t: "原本的陣列，內容沒有變" },
      opacity: 0,
    },
    {
      id: "old-1",
      kind: "card",
      x: OLD_X,
      y: ROW[0],
      w: 124,
      rows: 1,
      text: { tag: "#1 買牛奶", r1: "done: false" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "old-2",
      kind: "card",
      x: OLD_X,
      y: ROW[1],
      w: 124,
      rows: 1,
      text: { tag: "#2 寫作業", r1: "done: true" },
      opacity: 0,
      scale: 0.94,
    },
    // Right: the new array map makes.
    {
      id: "updated-name",
      kind: "label",
      x: NEW_X,
      y: 22,
      size: 14,
      mono: true,
      text: { t: "updated" },
      opacity: 0,
    },
    {
      id: "updated-note",
      kind: "label",
      x: NEW_X,
      y: 42,
      size: 13,
      text: { t: "map 產生的新陣列" },
      opacity: 0,
    },
    {
      id: "new-1",
      kind: "card",
      x: NEW_X,
      y: ROW[0],
      w: 124,
      rows: 1,
      text: {
        tag: "#1 買牛奶",
        r1: { text: "done: true", tone: "ok" },
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "new-1-note",
      kind: "pill",
      x: NEW_X,
      y: ROW[0] + 50,
      w: 84,
      text: { t: "新的物件" },
      opacity: 0,
    },
    {
      id: "new-2",
      kind: "card",
      x: NEW_X,
      y: ROW[1],
      w: 124,
      rows: 1,
      text: { tag: "#2 寫作業", r1: "done: true" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "new-2-note",
      kind: "pill",
      x: NEW_X,
      y: ROW[1] + 50,
      w: 104,
      tint: "muted",
      text: { t: "沿用原本的物件" },
      opacity: 0,
    },
    // Between them: what happens to each item.
    {
      id: "spread",
      kind: "arrow",
      x: 166,
      y: ROW[0],
      dx: 148,
      dy: 0,
      text: { t: "id 符合" },
      opacity: 0,
    },
    {
      id: "spread-note",
      kind: "label",
      x: 240,
      y: ROW[0] + 22,
      size: 13,
      text: { t: "用展開做出新物件" },
      opacity: 0,
    },
    {
      id: "reuse",
      kind: "wire",
      x: 166,
      y: ROW[1],
      dx: 148,
      dy: 0,
      opacity: 0,
    },
    {
      id: "reuse-why",
      kind: "label",
      x: 240,
      y: ROW[1] - 14,
      size: 13,
      text: { t: "id 不符合" },
      opacity: 0,
    },
    {
      id: "reuse-note",
      kind: "label",
      x: 240,
      y: ROW[1] + 22,
      size: 13,
      text: { t: "原樣放進新陣列" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "用 `map` 修改 `id` 為 1 的那一筆。先看原本的陣列 `todos`。",
      changes: [
        { actor: "todos-name", opacity: 1 },
        { actor: "old-1", opacity: 1, scale: 1 },
        { actor: "old-2", opacity: 1, scale: 1, at: 300 },
      ],
    },
    {
      caption: "`map` 產生新陣列 `updated`，對每一筆呼叫一次回呼函式。",
      changes: [
        { actor: "updated-name", opacity: 1 },
        { actor: "updated-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "#1 的 `id` 符合：用展開做出新物件，`done` 改成 `true`。",
      focus: ["spread", "new-1"],
      changes: [
        { actor: "old-1", tone: "active" },
        { actor: "spread", opacity: 1, tone: "active", at: "with" },
        { actor: "spread-note", opacity: 1, at: "with" },
        { actor: "new-1", opacity: 1, scale: 1 },
        { actor: "new-1-note", opacity: 1 },
      ],
    },
    {
      caption: "#2 的 `id` 不符合：原樣放進新陣列，沿用原本的物件。",
      focus: ["reuse", "new-2"],
      changes: [
        { actor: "old-1", tone: "none" },
        { actor: "spread", tone: "none", at: "with" },
        { actor: "old-2", tone: "active", at: "with" },
        { actor: "reuse", opacity: 1, tone: "active", at: "with" },
        { actor: "reuse-why", opacity: 1, at: "with" },
        { actor: "reuse-note", opacity: 1, at: "with" },
        { actor: "new-2", opacity: 1, scale: 1 },
        { actor: "new-2-note", opacity: 1 },
      ],
    },
    {
      caption: "`todos` 與它裡面的物件完全沒有變：#1 還是 `done: false`。",
      changes: [
        { actor: "old-2", tone: "none" },
        { actor: "reuse", tone: "none", at: "with" },
        { actor: "todos-note", opacity: 1 },
        {
          actor: "old-1",
          text: { r1: { text: "done: false", tone: "ok" } },
        },
        { actor: "old-1", pulse: true },
      ],
    },
  ],
};

export default scene;
