// Day 09, 「今天的主線：TodoRepository」: what `findById(1)` hands out is a
// copy. Your program changes the copy with `todo.complete()`; the private
// rows array still says `done: false` until `save(todo)` makes the
// repository replace the old row with `todo.toData()`.

import type { StoryScene } from "../types.ts";

const REPO = { x: 240, y: 160 } as const;
// Between your program and the repository, and between it and the rows.
const UPPER_GAP = 112;
const LOWER_GAP = 207;

const scene: StoryScene = {
  id: "day09-copy-then-save",
  title: "讀出來、修改、save()",
  alt: "上方是你的程式，中間是 InMemoryTodoRepository，下方是它私有的 rows 陣列，存著 { id: 1, done: false }。findById(1) 交出一份新建立的 Todo 複本；todo.complete() 只改了複本，rows 裡仍是 false；save(todo) 之後，Repository 用 todo.toData() 換掉舊的那一筆，rows 裡才變成 done: true。",
  height: 330,
  floor: null,
  actors: [
    {
      id: "prog",
      kind: "box",
      icon: "fn",
      x: 100,
      y: 40,
      w: 150,
      text: { t: "你的程式" },
    },
    {
      id: "repo",
      kind: "box",
      icon: "cube",
      x: REPO.x,
      y: REPO.y,
      w: 236,
      text: { t: "InMemoryTodoRepository" },
    },
    {
      id: "rows",
      kind: "card",
      x: 240,
      y: 262,
      w: 230,
      rows: 1,
      tint: "gold",
      text: { tag: "私有的 rows 陣列", r1: "{ id: 1, done: false }" },
    },
    {
      id: "note",
      kind: "label",
      x: 240,
      y: 314,
      size: 14,
      text: { t: "還沒變：done 仍是 false" },
      opacity: 0,
    },
    {
      id: "find",
      kind: "pill",
      x: 100,
      y: 80,
      w: 112,
      tint: "foam",
      text: { t: "findById(1)" },
      opacity: 0,
    },
    {
      id: "copy",
      kind: "card",
      x: REPO.x,
      y: UPPER_GAP,
      w: 210,
      rows: 1,
      tint: "pine",
      text: { tag: "新建立的 Todo（複本）", r1: "{ id: 1, done: false }" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-data",
      kind: "pill",
      x: REPO.x,
      y: REPO.y + 20,
      w: 124,
      tint: "foam",
      text: { t: "todo.toData()" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "你的程式呼叫 `findById(1)`，向 Repository 要 id 為 1 的那一筆。",
      changes: [
        { actor: "find", opacity: 1, dur: 200 },
        { actor: "find", x: REPO.x, y: UPPER_GAP, arc: 20, dur: 900 },
        { actor: "repo", pulse: true },
      ],
    },
    {
      caption: "Repository 到私有的 `rows` 陣列裡，找出 id 為 1 的那一筆。",
      changes: [
        { actor: "find", y: LOWER_GAP, dur: 800 },
        {
          actor: "rows",
          text: { r1: { text: "{ id: 1, done: false }", tone: "active" } },
        },
        { actor: "rows", pulse: true },
      ],
    },
    {
      caption: "交出去的是用 `Todo.fromData()` 新建立的 `Todo`：一份複本。",
      focus: ["copy"],
      changes: [
        { actor: "find", opacity: 0 },
        { actor: "rows", text: { r1: "{ id: 1, done: false }" }, at: "with" },
        { actor: "copy", opacity: 1, dur: 200 },
        { actor: "copy", x: 340, y: 44, scale: 1, arc: 20, dur: 900 },
      ],
    },
    {
      caption: "`todo.complete()` 改的是你手上的複本：`done` 變成 `true`。",
      changes: [
        { actor: "prog", pulse: true },
        {
          actor: "copy",
          text: { r1: { text: "{ id: 1, done: true }", tone: "active" } },
          typing: true,
          at: "with",
        },
      ],
      focus: ["copy"],
    },
    {
      caption: "還沒變：私有的 `rows` 陣列裡，`done` 仍是 `false`。",
      changes: [
        { actor: "note", opacity: 1 },
        {
          actor: "rows",
          text: { r1: { text: "{ id: 1, done: false }", tone: "active" } },
          at: "with",
        },
        { actor: "rows", pulse: true },
      ],
    },
    {
      caption: "呼叫 `save(todo)`，把改過的複本交回 Repository。",
      changes: [
        { actor: "copy", text: { tag: "save(todo)" } },
        { actor: "copy", x: REPO.x, y: 100, arc: 16, dur: 900 },
        { actor: "repo", pulse: true },
      ],
    },
    {
      caption:
        "Repository 用 `todo.toData()` 換掉舊的那一筆：現在 `done` 是 `true`。",
      changes: [
        { actor: "copy", opacity: 0 },
        { actor: "to-data", opacity: 1, dur: 200 },
        { actor: "to-data", y: LOWER_GAP, dur: 600 },
        {
          actor: "rows",
          text: { r1: { text: "{ id: 1, done: true }", tone: "ok" } },
        },
        {
          actor: "note",
          text: { t: { text: "現在 done 是 true", tone: "ok" } },
          at: "with",
        },
      ],
    },
  ],
};

export default scene;
