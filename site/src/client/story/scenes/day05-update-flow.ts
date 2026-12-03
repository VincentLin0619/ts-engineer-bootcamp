// Day 05, 「5. Update：舊陣列不動，回傳新陣列」: the old and the new array
// after updateTodo(todos, 2, { done: true }). map goes through every item:
// ids that do not match go into the new array as they are, the matching one
// is copied and gets the changes. The old #2 is still done: false.

import type { StoryScene } from "../types.ts";

const OLD_X = 114;
const NEW_X = 366;
// Rows of the three todos, in both arrays.
const ROW = [76, 148, 220] as const;

const scene: StoryScene = {
  id: "day05-update-flow",
  title: "updateTodo：舊陣列不動",
  alt: "左邊是舊陣列 todos 的三筆，都是 done：false。呼叫 updateTodo(todos, 2, { done: true }) 後，右邊的新陣列一筆一筆出現：#1、#3 的 id 不符，原樣放進去；#2 的 id 相符，複製一份再套用 changes，變成 done：true。舊陣列的 #2 仍然是 done：false。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "old-label",
      kind: "label",
      x: OLD_X,
      y: 22,
      size: 14,
      text: { t: "舊陣列 todos" },
    },
    {
      id: "o1",
      kind: "card",
      x: OLD_X,
      y: ROW[0],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#1 買牛奶", r1: "done：false" },
    },
    {
      id: "o2",
      kind: "card",
      x: OLD_X,
      y: ROW[1],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#2 寫作業", r1: "done：false" },
    },
    {
      id: "o3",
      kind: "card",
      x: OLD_X,
      y: ROW[2],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#3 倒垃圾", r1: "done：false" },
    },
    {
      id: "call",
      kind: "pill",
      x: 240,
      y: 290,
      w: 292,
      text: { t: "updateTodo(todos, 2, { done: true })" },
      opacity: 0,
    },
    {
      id: "new-label",
      kind: "label",
      x: NEW_X,
      y: 22,
      size: 14,
      text: { t: "回傳的新陣列" },
      opacity: 0,
    },
    // map: one arrow per item, old array to new array.
    {
      id: "a1",
      kind: "arrow",
      x: 174,
      y: ROW[0],
      dx: 132,
      dy: 0,
      text: { t: "id 不符：原樣放進" },
      opacity: 0,
    },
    {
      id: "a2",
      kind: "arrow",
      x: 174,
      y: ROW[1],
      dx: 132,
      dy: 0,
      text: { t: "id 相符：複製後套用" },
      opacity: 0,
    },
    {
      id: "a3",
      kind: "arrow",
      x: 174,
      y: ROW[2],
      dx: 132,
      dy: 0,
      text: { t: "id 不符：原樣放進" },
      opacity: 0,
    },
    {
      id: "n1",
      kind: "card",
      x: NEW_X,
      y: ROW[0],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#1 買牛奶", r1: "done：false" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "n2",
      kind: "card",
      x: NEW_X,
      y: ROW[1],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#2 寫作業", r1: "done：false" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "n3",
      kind: "card",
      x: NEW_X,
      y: ROW[2],
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "#3 倒垃圾", r1: "done：false" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "呼叫 `updateTodo(todos, 2, { done: true })`：舊陣列有三筆。",
      changes: [{ actor: "call", opacity: 1 }],
    },
    {
      caption: "#1 的 `id` 不符：原樣放進新陣列。",
      changes: [
        { actor: "new-label", opacity: 1 },
        { actor: "a1", opacity: 1, tone: "active", at: "with" },
        { actor: "n1", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "#2 的 `id` 相符：複製一份，再套用 `changes`，`done` 變成 `true`。",
      changes: [
        { actor: "a1", tone: "none" },
        { actor: "a2", opacity: 1, tone: "active", at: "with" },
        { actor: "n2", opacity: 1, scale: 1 },
        {
          actor: "n2",
          text: { r1: { text: "done：true", tone: "ok" } },
          at: 1200,
        },
      ],
    },
    {
      caption: "#3 的 `id` 不符：原樣放進新陣列。",
      changes: [
        { actor: "a2", tone: "none" },
        { actor: "a3", opacity: 1, tone: "active", at: "with" },
        { actor: "n3", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "舊陣列完全沒有被修改：#2 仍然是 `done: false`。",
      changes: [
        { actor: "a3", tone: "none" },
        {
          actor: "old-label",
          text: { t: { text: "舊陣列 todos：完全沒有被修改", tone: "ok" } },
          at: "with",
        },
        {
          actor: "o2",
          text: { r1: { text: "done：false", tone: "active" } },
        },
        { actor: "o2", pulse: true },
      ],
    },
  ],
};

export default scene;
