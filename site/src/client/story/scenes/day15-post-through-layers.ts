// Day 15, 「加上 HTTP 層的分層架構」: one `POST /todos` going down the layers
// and back. The layers stand in a column; calls go down on the left of each
// gap (foam), results come back up on the right (pine). Each layer only talks
// to the one next to it. The messages are the lesson's sequence diagram.

import type { ActorSpec, StoryScene } from "../types.ts";

const COLUMN = { x: 340, w: 220 } as const;
// Centre y of the four layers, and of the three gaps between them.
const LAYER = [40, 122, 204, 286] as const;
const GAP = [81, 163, 245] as const;
const DOWN_X = 310;
const UP_X = 370;
const WIRE = { x: 114, y: 40, length: 112 } as const;

/** A down arrow and its call label, an up arrow and its result label. */
function gap(index: number): ActorSpec[] {
  const y = GAP[index] ?? 0;
  const n = index + 1;
  return [
    {
      id: `down-${n}`,
      kind: "arrow",
      x: DOWN_X,
      y: y - 14,
      dx: 0,
      dy: 28,
      tint: "foam",
      opacity: 0,
    },
    {
      id: `call-${n}`,
      kind: "label",
      x: DOWN_X - 12,
      y: y + 1,
      size: 13,
      anchor: "end",
      mono: true,
      opacity: 0,
    },
    {
      id: `up-${n}`,
      kind: "arrow",
      x: UP_X,
      y: y + 14,
      dx: 0,
      dy: -28,
      tint: "pine",
      opacity: 0,
    },
    {
      id: `back-${n}`,
      kind: "label",
      x: UP_X + 12,
      y: y + 1,
      size: 13,
      anchor: "start",
      mono: true,
      opacity: 0,
    },
  ];
}

const scene: StoryScene = {
  id: "day15-post-through-layers",
  title: "一個 POST /todos 走過每一層",
  alt: '左上是 client，右邊由上往下是 http-api.ts、TodoService、SqliteTodoRepository、SQLite。client 送出 POST /todos；http-api.ts 用 parseNewTodoBody 檢查 body，再呼叫 add("買牛奶")；TodoService 先 findAll()，Repository 送 SELECT，資料列回來變成 Todo[]；再 create({ title, priority })，送 INSERT，新的 id 回來變成 Todo，一路交回 http-api.ts；最後回給 client 201 Created，body 是 todo.toData() 的 JSON。',
  height: 320,
  floor: null,
  actors: [
    {
      id: "client",
      kind: "laptop",
      x: 58,
      y: 36,
      w: 72,
      text: { label: "client" },
    },
    {
      id: "wire-out",
      kind: "wire",
      x: WIRE.x,
      y: WIRE.y,
      dx: WIRE.length,
      dy: 0,
    },
    {
      id: "wire-back",
      kind: "wire",
      x: WIRE.x + WIRE.length,
      y: WIRE.y,
      dx: -WIRE.length,
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "http",
      kind: "box",
      icon: "entry",
      x: COLUMN.x,
      y: LAYER[0],
      w: COLUMN.w,
      text: { t: "http-api.ts" },
    },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: COLUMN.x,
      y: LAYER[1],
      w: COLUMN.w,
      text: { t: "TodoService" },
    },
    {
      id: "repo",
      kind: "box",
      icon: "cube",
      x: COLUMN.x,
      y: LAYER[2],
      w: COLUMN.w,
      text: { t: "SqliteTodoRepository" },
    },
    {
      id: "db",
      kind: "box",
      icon: "db",
      x: COLUMN.x,
      y: LAYER[3],
      w: COLUMN.w,
      text: { t: "SQLite" },
    },
    ...gap(0),
    ...gap(1),
    ...gap(2),
    {
      id: "request",
      kind: "card",
      x: 110,
      y: 218,
      w: 200,
      rows: 2,
      text: {
        tag: "request",
        r1: "POST /todos",
        r2: '{ "title": "買牛奶" }',
      },
      opacity: 0,
      scale: 0.94,
    },
    // Pinned to the request card's top-right corner, clear of its text.
    {
      id: "checked",
      kind: "badge",
      glyph: "check",
      x: 204,
      y: 188,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "response",
      kind: "card",
      x: 110,
      y: 218,
      w: 200,
      rows: 2,
      tint: "pine",
      text: {
        tag: "response",
        r1: "201 Created",
        r2: "todo.toData() 的 JSON",
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "letter-out",
      kind: "envelope",
      x: WIRE.x + 26,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "letter-back",
      kind: "envelope",
      x: WIRE.x + WIRE.length - 26,
      y: WIRE.y,
      tint: "pine",
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "client 送出 `POST /todos`，body 是 JSON 文字。",
      changes: [
        { actor: "request", opacity: 1, scale: 1 },
        { actor: "letter-out", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        {
          actor: "letter-out",
          x: WIRE.x + WIRE.length - 26,
          arc: 24,
          dur: 800,
        },
        { actor: "wire-out", tone: "none" },
      ],
    },
    {
      caption: "`http-api.ts` 先用 `parseNewTodoBody` 檢查 body。",
      focus: ["request", "checked"],
      changes: [
        { actor: "letter-out", opacity: 0, scale: 0.6 },
        { actor: "http", pulse: true, at: "with" },
        { actor: "request", text: { tag: "parseNewTodoBody：通過" } },
        {
          actor: "request",
          text: { r2: { text: '{ "title": "買牛奶" }', tone: "ok" } },
        },
        { actor: "checked", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: '檢查通過，呼叫 `TodoService` 的 `add("買牛奶")`。',
      changes: [
        { actor: "down-1", opacity: 1 },
        {
          actor: "call-1",
          opacity: 1,
          text: { t: { text: 'add("買牛奶")', tone: "active" } },
          at: "with",
        },
        { actor: "service", pulse: true },
      ],
    },
    {
      caption:
        "先用 `findAll()` 檢查標題有沒有重複：Repository 送出 `SELECT`。",
      changes: [
        { actor: "call-1", text: { t: 'add("買牛奶")' } },
        { actor: "down-2", opacity: 1, at: "with" },
        {
          actor: "call-2",
          opacity: 1,
          text: { t: { text: "findAll()", tone: "active" } },
          at: "with",
        },
        { actor: "down-3", opacity: 1, at: 600 },
        {
          actor: "call-3",
          opacity: 1,
          text: { t: { text: "SELECT", tone: "active" } },
          at: "with",
        },
      ],
    },
    {
      caption:
        "SQLite 回傳資料列，Repository 再把 `Todo[]` 交回 `TodoService`。",
      changes: [
        { actor: "call-2", text: { t: "findAll()" } },
        { actor: "call-3", text: { t: "SELECT" }, at: "with" },
        { actor: "up-3", opacity: 1, at: "with" },
        {
          actor: "back-3",
          opacity: 1,
          text: { t: { text: "資料列", tone: "ok" } },
          at: "with",
        },
        { actor: "up-2", opacity: 1, at: 600 },
        {
          actor: "back-2",
          opacity: 1,
          text: { t: { text: "Todo[]", tone: "ok" } },
          at: "with",
        },
      ],
    },
    {
      caption: "接著 `create({ title, priority })`：Repository 送出 `INSERT`。",
      changes: [
        { actor: "up-2", opacity: 0 },
        { actor: "back-2", opacity: 0, at: "with" },
        { actor: "up-3", opacity: 0, at: "with" },
        { actor: "back-3", opacity: 0, at: "with" },
        {
          actor: "call-2",
          text: { t: { text: "create({ title, priority })", tone: "active" } },
          typing: true,
        },
        {
          actor: "call-3",
          text: { t: { text: "INSERT", tone: "active" } },
        },
      ],
    },
    {
      caption: "SQLite 回傳新的 id，`Todo` 一路交回 `http-api.ts`。",
      focus: ["up-3", "back-3", "up-1", "back-1"],
      changes: [
        { actor: "call-2", text: { t: "create({ title, priority })" } },
        { actor: "call-3", text: { t: "INSERT" }, at: "with" },
        { actor: "up-3", opacity: 1, at: "with" },
        {
          actor: "back-3",
          opacity: 1,
          text: { t: { text: "新的 id", tone: "ok" } },
          at: "with",
        },
        { actor: "up-2", opacity: 1, at: 500 },
        {
          actor: "back-2",
          opacity: 1,
          text: { t: { text: "Todo", tone: "ok" } },
          at: "with",
        },
        { actor: "up-1", opacity: 1, at: 1000 },
        {
          actor: "back-1",
          opacity: 1,
          text: { t: { text: "Todo", tone: "ok" } },
          at: "with",
        },
      ],
    },
    {
      caption: "回給 client `201 Created`，body 是 `todo.toData()` 的 JSON。",
      changes: [
        { actor: "request", opacity: 0, scale: 0.9, dur: 320 },
        { actor: "checked", opacity: 0, at: "with" },
        { actor: "response", opacity: 1, scale: 1 },
        { actor: "wire-out", opacity: 0, at: "with" },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "letter-back", opacity: 1, dur: 200 },
        { actor: "letter-back", x: WIRE.x + 26, arc: 24, dur: 800 },
        { actor: "wire-back", tone: "none" },
      ],
    },
  ],
};

export default scene;
