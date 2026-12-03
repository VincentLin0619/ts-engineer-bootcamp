// Day 05, 「6. Delete：只留下 id 不同的」: where each item of the old array
// goes in deleteTodo(todos, 2). filter keeps #1 and #3, whose id is not 2;
// #2 is not put anywhere. The old array still has all three.

import type { StoryScene } from "../types.ts";

const OLD_Y = 66;
const NEW_Y = 226;

const scene: StoryScene = {
  id: "day05-delete-flow",
  title: "deleteTodo：只留下 id 不同的",
  alt: "上面是舊陣列 todos 的三筆：#1 買牛奶、#2 寫作業、#3 倒垃圾。deleteTodo(todos, 2) 逐筆決定：#1、#3 的 id 不是 2，留下來，放進下面回傳的新陣列；#2 的 id 是 2，不放進新陣列，沒有被放進任何地方。舊陣列仍然有三筆。",
  floor: null,
  actors: [
    {
      id: "old-label",
      kind: "label",
      x: 240,
      y: 20,
      size: 14,
      text: { t: "舊陣列 todos" },
    },
    {
      id: "b1",
      kind: "cell",
      x: 120,
      y: OLD_Y,
      w: 96,
      tint: "gold",
      text: { v: "#1 買牛奶" },
    },
    {
      id: "b2",
      kind: "cell",
      x: 240,
      y: OLD_Y,
      w: 96,
      tint: "gold",
      text: { v: "#2 寫作業" },
    },
    {
      id: "b3",
      kind: "cell",
      x: 360,
      y: OLD_Y,
      w: 96,
      tint: "gold",
      text: { v: "#3 倒垃圾" },
    },
    // #1: kept.
    {
      id: "keep1",
      kind: "arrow",
      x: 124,
      y: 92,
      dx: 48,
      dy: 108,
      opacity: 0,
    },
    {
      id: "keep1-why",
      kind: "label",
      x: 136,
      y: 146,
      size: 13,
      anchor: "end",
      text: { t: "id 不是 2：留下" },
      opacity: 0,
    },
    // #2: not put into the new array.
    {
      id: "drop2",
      kind: "arrow",
      x: 220,
      y: 92,
      dx: 0,
      dy: 56,
      opacity: 0,
    },
    {
      id: "drop2-why",
      kind: "label",
      x: 230,
      y: 120,
      size: 13,
      anchor: "start",
      text: { t: "id 是 2：不放進" },
      opacity: 0,
    },
    {
      id: "nowhere",
      kind: "pill",
      x: 240,
      y: 166,
      w: 136,
      tint: "muted",
      text: { t: "沒有被放進任何地方" },
      opacity: 0,
    },
    // #3: kept.
    {
      id: "keep3",
      kind: "arrow",
      x: 356,
      y: 92,
      dx: -48,
      dy: 108,
      opacity: 0,
    },
    {
      id: "keep3-why",
      kind: "label",
      x: 344,
      y: 146,
      size: 13,
      anchor: "start",
      text: { t: "id 不是 2：留下" },
      opacity: 0,
    },
    // The returned array: #1 and #3 side by side.
    {
      id: "a1",
      kind: "cell",
      x: 190,
      y: NEW_Y,
      w: 96,
      tint: "gold",
      text: { v: "#1 買牛奶" },
      opacity: 0,
    },
    {
      id: "a3",
      kind: "cell",
      x: 290,
      y: NEW_Y,
      w: 96,
      tint: "gold",
      text: { v: "#3 倒垃圾" },
      opacity: 0,
    },
    {
      id: "new-label",
      kind: "label",
      x: 240,
      y: 276,
      size: 14,
      text: { t: "回傳的新陣列" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "`deleteTodo(todos, 2)` 用 `filter`：#1 的 `id` 不是 2，留下。",
      changes: [
        { actor: "b1", tone: "active" },
        { actor: "keep1", opacity: 1, tone: "active", at: "with" },
        { actor: "keep1-why", opacity: 1, at: "with" },
        { actor: "a1", opacity: 1 },
        { actor: "new-label", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "#2 的 `id` 是 2：不放進新陣列，沒有被放進任何地方。",
      changes: [
        { actor: "b1", tone: "none" },
        { actor: "keep1", tone: "none", at: "with" },
        { actor: "b2", tone: "active", at: "with" },
        { actor: "drop2", opacity: 1, tone: "active", at: "with" },
        { actor: "drop2-why", opacity: 1, at: "with" },
        { actor: "nowhere", opacity: 1 },
      ],
    },
    {
      caption: "#3 的 `id` 不是 2：留下。回傳的新陣列只有 #1、#3。",
      changes: [
        { actor: "b2", tone: "none" },
        { actor: "drop2", tone: "none", at: "with" },
        { actor: "b3", tone: "active", at: "with" },
        { actor: "keep3", opacity: 1, tone: "active", at: "with" },
        { actor: "keep3-why", opacity: 1, at: "with" },
        { actor: "a3", opacity: 1 },
      ],
    },
    {
      caption: "舊陣列仍然有三筆：只要還有變數指向它，原本的資料就在。",
      focus: ["old-label", "b2"],
      changes: [
        { actor: "b3", tone: "none" },
        { actor: "keep3", tone: "none", at: "with" },
        {
          actor: "old-label",
          text: { t: { text: "舊陣列 todos：不變", tone: "ok" } },
          at: "with",
        },
        { actor: "b1", pulse: true },
        { actor: "b2", pulse: true, at: "with" },
        { actor: "b3", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
