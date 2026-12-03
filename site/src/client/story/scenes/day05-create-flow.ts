// Day 05, 「3. Create：先產生 id，再放到尾端」: where the data of
// createTodo(todos, { title: "倒垃圾", priority: "low" }) goes. nextId reads
// the old array (largest id 2, plus 1 is 3), the input and that id make the
// new Todo, and the returned array spreads ...todos, then puts it at the end.

import type { StoryScene } from "../types.ts";

// Centres of the cells in a row: the old array on top, the new one below.
const COL = [62, 158, 254] as const;
const OLD_Y = 60;
const NEW_Y = 266;

const scene: StoryScene = {
  id: "day05-create-flow",
  title: "createTodo 的資料流向",
  alt: "上面是舊陣列 todos（#1 買牛奶、#2 寫作業），右邊的 nextId 算出 3。右邊是輸入的 NewTodo（倒垃圾、low），和 nextId 一起組出新的 Todo（id 3、done false）。下面是回傳的新陣列：先展開舊陣列的 #1、#2，再把 #3 倒垃圾放在尾端。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "old-label",
      kind: "label",
      x: 16,
      y: 22,
      size: 14,
      anchor: "start",
      text: { t: "舊陣列 todos" },
    },
    {
      id: "o1",
      kind: "cell",
      x: COL[0],
      y: OLD_Y,
      w: 92,
      tint: "gold",
      text: { v: "#1 買牛奶" },
    },
    {
      id: "o2",
      kind: "cell",
      x: COL[1],
      y: OLD_Y,
      w: 92,
      tint: "gold",
      text: { v: "#2 寫作業" },
    },
    // nextId reads the old array.
    {
      id: "to-next",
      kind: "arrow",
      x: 208,
      y: OLD_Y,
      dx: 84,
      dy: 0,
      opacity: 0,
    },
    {
      id: "next",
      kind: "box",
      icon: "fn",
      x: 366,
      y: OLD_Y,
      w: 140,
      text: { t: "nextId" },
      opacity: 0,
    },
    // The NewTodo the caller passes in.
    {
      id: "input",
      kind: "card",
      x: 412,
      y: 160,
      w: 128,
      rows: 2,
      text: { tag: "輸入的 NewTodo", r1: "title：倒垃圾", r2: "priority：low" },
      opacity: 0,
      scale: 0.94,
    },
    // The new Todo, made from the input and the id from nextId.
    {
      id: "next-to-todo",
      kind: "arrow",
      x: 340,
      y: 86,
      dx: -48,
      dy: 29,
      opacity: 0,
    },
    {
      id: "input-to-todo",
      kind: "arrow",
      x: 346,
      y: 160,
      dx: -38,
      dy: 0,
      opacity: 0,
    },
    {
      id: "todo",
      kind: "card",
      x: 236,
      y: 160,
      w: 136,
      rows: 2,
      tint: "iris",
      text: { tag: "組出新的 Todo", r1: "id：3", r2: "done：false" },
      opacity: 0,
      scale: 0.94,
    },
    // The returned array: first ...todos, then the new Todo at the end.
    {
      id: "spread",
      kind: "arrow",
      x: 110,
      y: 86,
      dx: 0,
      dy: 154,
      text: { t: "展開 ...todos" },
      opacity: 0,
    },
    {
      id: "append",
      kind: "arrow",
      x: COL[2],
      y: 206,
      dx: 0,
      dy: 34,
      text: { t: "放在尾端" },
      opacity: 0,
    },
    {
      id: "n1",
      kind: "cell",
      x: COL[0],
      y: NEW_Y,
      w: 92,
      tint: "gold",
      text: { v: "#1 買牛奶" },
      opacity: 0,
    },
    {
      id: "n2",
      kind: "cell",
      x: COL[1],
      y: NEW_Y,
      w: 92,
      tint: "gold",
      text: { v: "#2 寫作業" },
      opacity: 0,
    },
    {
      id: "n3",
      kind: "cell",
      x: COL[2],
      y: NEW_Y,
      w: 92,
      tint: "gold",
      tone: "ok",
      text: { v: "#3 倒垃圾" },
      opacity: 0,
    },
    {
      id: "new-label",
      kind: "label",
      x: 312,
      y: NEW_Y,
      size: 14,
      anchor: "start",
      text: { t: "回傳的新陣列" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "`nextId` 看舊陣列：最大的 `id` 是 2，加 1 得到 3。",
      changes: [
        { actor: "to-next", opacity: 1, tone: "active" },
        { actor: "next", opacity: 1 },
        { actor: "next", text: { t: { text: "nextId → 3", tone: "active" } } },
      ],
    },
    {
      caption: "輸入的 `NewTodo` 只有標題和優先度：倒垃圾、`low`。",
      changes: [
        { actor: "to-next", tone: "none" },
        { actor: "input", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "組出新的 Todo：`id` 是 3，`done` 固定從 `false` 開始。",
      changes: [
        { actor: "input-to-todo", opacity: 1, tone: "active" },
        { actor: "next-to-todo", opacity: 1, tone: "active", at: "with" },
        { actor: "todo", opacity: 1, scale: 1 },
        { actor: "todo", text: { r1: { text: "id：3", tone: "ok" } } },
      ],
    },
    {
      caption: "回傳的新陣列先展開 `...todos`：放進舊陣列的每一筆。",
      focus: ["spread", "n1", "n2"],
      changes: [
        { actor: "input-to-todo", tone: "none" },
        { actor: "next-to-todo", tone: "none", at: "with" },
        { actor: "spread", opacity: 1, tone: "active" },
        { actor: "n1", opacity: 1 },
        { actor: "n2", opacity: 1 },
      ],
    },
    {
      caption: "新的 Todo 放在尾端：回傳的新陣列是 #1、#2、#3 倒垃圾。",
      // The spread arrow's label reaches the left edge; keep the shot on
      // the new item so the text stays readable on a phone.
      focus: ["append", "n3", "new-label"],
      changes: [
        { actor: "spread", tone: "none" },
        { actor: "append", opacity: 1, tone: "active", at: "with" },
        { actor: "n3", opacity: 1 },
        { actor: "new-label", opacity: 1 },
      ],
    },
  ],
};

export default scene;
