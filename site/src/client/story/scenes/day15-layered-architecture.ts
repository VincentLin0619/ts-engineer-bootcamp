// Day 15, 「加上 HTTP 層的分層架構」: the layers after today, built from the
// top down. Arrows mean "uses" and only point down: client → http-api.ts,
// cli.ts and http-api.ts → TodoService → Todo and TodoRepository; the three
// repositories implement the interface (a dashed arrow up to it); the JSON
// and SQLite ones keep their data in todos.json and todos.sqlite.

import type { StoryScene } from "../types.ts";

// Rows of the boxes (centre y), and the implementation pills.
const ROW = { entry: 30, service: 106, model: 182 } as const;
const IMPL = { x: 188, w: 184, ys: [254, 290, 326] } as const;
const SPINE_X = 78;

const scene: StoryScene = {
  id: "day15-layered-architecture",
  title: "多了 HTTP 入口的分層",
  alt: "由上往下一層層長出來：client 用 HTTP 呼叫 http-api.ts；cli.ts 與 http-api.ts 兩個入口都使用 TodoService；TodoService 往下使用 Todo 與 TodoRepository 介面；InMemoryTodoRepository、JsonFileTodoRepository、SqliteTodoRepository 用一條往上指向介面的虛線箭頭表示 implements；後兩個分別存進 todos.json 與 todos.sqlite。",
  height: 350,
  floor: null,
  actors: [
    {
      id: "client",
      kind: "box",
      icon: "user",
      x: 72,
      y: ROW.entry,
      w: 112,
      text: { t: "client" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-http",
      kind: "arrow",
      x: 132,
      y: ROW.entry,
      dx: 46,
      dy: 0,
      text: { t: "HTTP" },
      opacity: 0,
    },
    {
      id: "http",
      kind: "box",
      icon: "entry",
      x: 258,
      y: ROW.entry,
      w: 150,
      text: { t: "http-api.ts" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "cli",
      kind: "box",
      icon: "terminal",
      x: 410,
      y: ROW.entry,
      w: 112,
      text: { t: "cli.ts" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "cli-to-service",
      kind: "arrow",
      x: 400,
      y: 57,
      dx: -66,
      dy: 22,
      opacity: 0,
    },
    {
      id: "http-to-service",
      kind: "arrow",
      x: 258,
      y: 57,
      dx: 0,
      dy: 22,
      opacity: 0,
    },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: 268,
      y: ROW.service,
      w: 170,
      text: { t: "TodoService" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-todo",
      kind: "arrow",
      x: 318,
      y: 133,
      dx: 58,
      dy: 23,
      opacity: 0,
    },
    {
      id: "todo",
      kind: "box",
      icon: "cube",
      x: 404,
      y: ROW.model,
      w: 110,
      text: { t: "Todo" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-repo",
      kind: "arrow",
      x: 218,
      y: 133,
      dx: -46,
      dy: 23,
      opacity: 0,
    },
    {
      id: "repo",
      kind: "box",
      icon: "contract",
      x: 150,
      y: ROW.model,
      w: 184,
      text: { t: "TodoRepository" },
      opacity: 0,
      scale: 0.94,
    },
    // "implements": each implementation joins a dashed spine that points up
    // at the interface.
    {
      id: "spine",
      kind: "arrow",
      dashed: true,
      x: SPINE_X,
      y: IMPL.ys[2] ?? 0,
      dx: 0,
      dy: 208 - (IMPL.ys[2] ?? 0),
      opacity: 0,
    },
    {
      id: "implements",
      kind: "label",
      x: 92,
      y: 228,
      size: 13,
      anchor: "start",
      text: { t: "implements" },
      opacity: 0,
    },
    ...(
      [
        ["memory", "InMemoryTodoRepository"],
        ["json", "JsonFileTodoRepository"],
        ["sqlite", "SqliteTodoRepository"],
      ] as const
    ).flatMap(([id, name], index) => {
      const y = IMPL.ys[index] ?? 0;
      return [
        {
          id: `${id}-link`,
          kind: "wire" as const,
          x: SPINE_X + 2,
          y,
          dx: 14,
          dy: 0,
          opacity: 0,
        },
        {
          id,
          kind: "pill" as const,
          x: IMPL.x,
          y,
          w: IMPL.w,
          text: { t: name },
          opacity: 0,
        },
      ];
    }),
    {
      id: "to-json-file",
      kind: "arrow",
      x: 284,
      y: IMPL.ys[1] ?? 0,
      dx: 40,
      dy: 0,
      opacity: 0,
    },
    {
      id: "json-file",
      kind: "pill",
      x: 376,
      y: IMPL.ys[1] ?? 0,
      w: 96,
      tint: "gold",
      text: { t: "todos.json" },
      opacity: 0,
    },
    {
      id: "to-sqlite-file",
      kind: "arrow",
      x: 284,
      y: IMPL.ys[2] ?? 0,
      dx: 40,
      dy: 0,
      opacity: 0,
    },
    {
      id: "sqlite-file",
      kind: "pill",
      x: 382,
      y: IMPL.ys[2] ?? 0,
      w: 108,
      tint: "gold",
      text: { t: "todos.sqlite" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "client（curl、fetch、瀏覽器）用 HTTP 呼叫今天新增的入口 `http-api.ts`。",
      changes: [
        { actor: "client", opacity: 1, scale: 1 },
        { actor: "to-http", opacity: 1 },
        { actor: "http", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "`cli.ts` 是終端機入口，它使用 `TodoService`：跨多筆資料的規則。",
      changes: [
        { actor: "cli", opacity: 1, scale: 1 },
        { actor: "cli-to-service", opacity: 1 },
        { actor: "service", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`http-api.ts` 也使用同一個 `TodoService`：規則只寫一次。",
      changes: [
        { actor: "http-to-service", opacity: 1 },
        { actor: "service", pulse: true },
      ],
    },
    {
      caption: "`TodoService` 往下使用 `Todo`：單筆資料的規則。",
      changes: [
        { actor: "to-todo", opacity: 1 },
        { actor: "todo", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "也使用 `TodoRepository`：一個介面，是儲存的合約。",
      changes: [
        { actor: "to-repo", opacity: 1 },
        { actor: "repo", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "三個 Repository 都 implements 這個介面（虛線）。",
      changes: [
        { actor: "spine", opacity: 1 },
        { actor: "implements", opacity: 1, at: "with" },
        { actor: "memory-link", opacity: 1 },
        { actor: "memory", opacity: 1, at: "with" },
        { actor: "json-link", opacity: 1 },
        { actor: "json", opacity: 1, at: "with" },
        { actor: "sqlite-link", opacity: 1 },
        { actor: "sqlite", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "JSON 版把資料存進 `todos.json`，SQLite 版存進 `todos.sqlite`。",
      changes: [
        { actor: "to-json-file", opacity: 1 },
        { actor: "json-file", opacity: 1, at: "with" },
        { actor: "to-sqlite-file", opacity: 1 },
        { actor: "sqlite-file", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "箭頭只往下。新增入口不必動下面任何一層，這是 Day 10 分層的回報。",
      changes: [{ actor: "http", tone: "active", pulse: true }],
    },
  ],
};

export default scene;
