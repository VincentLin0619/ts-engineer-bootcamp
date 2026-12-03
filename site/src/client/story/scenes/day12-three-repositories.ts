// Day 12, 「三個可以互換的 Repository」: the layers from `cli.ts` down to the
// `TodoRepository` interface, built one beat at a time, then the three
// implementations take turns under the interface, each with its storage:
// the in-memory array, `todos.json`, and today's `todos.sqlite`.

import type { StoryScene } from "../types.ts";

const X = 190;
const ROLE = { size: 14, anchor: "start" } as const;

const scene: StoryScene = {
  id: "day12-three-repositories",
  title: "三個可以互換的 Repository",
  alt: "由上往下是 cli.ts（讀指令、印結果）、TodoService（商業規則）、TodoRepository 介面（CRUD 的合約）。介面下面輪流換上三個實作：InMemoryTodoRepository 用記憶體裡的陣列，JsonFileTodoRepository 用 todos.json，今天新增的 SqliteTodoRepository 用 todos.sqlite。上面幾層都不用改。",
  height: 372,
  floor: null,
  actors: [
    {
      id: "cli",
      kind: "box",
      icon: "terminal",
      x: X,
      y: 30,
      w: 150,
      text: { t: "cli.ts" },
      opacity: 0,
    },
    {
      id: "cli-role",
      kind: "label",
      ...ROLE,
      x: X + 86,
      y: 30,
      text: { t: "讀指令、印結果" },
      opacity: 0,
    },
    {
      id: "to-svc",
      kind: "arrow",
      x: X,
      y: 58,
      dx: 0,
      dy: 18,
      opacity: 0,
    },
    {
      id: "svc",
      kind: "box",
      icon: "gear",
      x: X,
      y: 100,
      w: 170,
      text: { t: "TodoService" },
      opacity: 0,
    },
    {
      id: "svc-role",
      kind: "label",
      ...ROLE,
      x: X + 96,
      y: 100,
      text: { t: "商業規則" },
      opacity: 0,
    },
    {
      id: "to-repo",
      kind: "arrow",
      x: X,
      y: 128,
      dx: 0,
      dy: 18,
      opacity: 0,
    },
    {
      id: "repo",
      kind: "box",
      icon: "contract",
      x: X,
      y: 170,
      w: 232,
      text: { t: "TodoRepository（介面）" },
      opacity: 0,
    },
    {
      id: "repo-role",
      kind: "label",
      ...ROLE,
      x: X + 124,
      y: 170,
      text: { t: "CRUD 的合約" },
      opacity: 0,
    },
    // The implementation under the interface: a dashed arrow pointing up at
    // the contract, as in the diagram.
    {
      id: "implements",
      kind: "arrow",
      dashed: true,
      x: X,
      y: 232,
      dx: 0,
      dy: -36,
      opacity: 0,
    },
    {
      id: "implements-label",
      kind: "label",
      x: X - 12,
      y: 214,
      size: 13,
      anchor: "end",
      text: { t: "實作" },
      opacity: 0,
    },
    {
      id: "impl",
      kind: "box",
      icon: "cube",
      x: X,
      y: 258,
      w: 236,
      text: { t: "InMemoryTodoRepository" },
      opacity: 0,
    },
    {
      id: "to-store",
      kind: "arrow",
      x: X,
      y: 286,
      dx: 0,
      dy: 22,
      opacity: 0,
    },
    // Three storages, one per implementation, in the same place.
    ...[-42, 0, 42].map((dx, index) => ({
      id: `slot-${index + 1}`,
      kind: "cell" as const,
      x: X + dx,
      y: 334,
      w: 40,
      opacity: 0,
    })),
    {
      id: "array-label",
      kind: "label",
      ...ROLE,
      size: 13,
      x: X + 74,
      y: 334,
      text: { t: "記憶體裡的陣列" },
      opacity: 0,
    },
    {
      id: "json",
      kind: "box",
      icon: "file",
      x: X,
      y: 334,
      w: 160,
      text: { t: "todos.json" },
      opacity: 0,
    },
    {
      id: "sqlite",
      kind: "box",
      icon: "db",
      x: X,
      y: 334,
      w: 170,
      text: { t: "todos.sqlite" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "最上層是 `cli.ts`：讀指令、印結果。",
      changes: [
        { actor: "cli", opacity: 1 },
        { actor: "cli-role", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "往下一層是 `TodoService`：商業規則寫在這裡。",
      changes: [
        { actor: "to-svc", opacity: 1 },
        { actor: "svc", opacity: 1 },
        { actor: "svc-role", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`TodoService` 只認識介面 `TodoRepository`：CRUD 的合約。",
      changes: [
        { actor: "to-repo", opacity: 1 },
        { actor: "repo", opacity: 1 },
        { actor: "repo-role", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "`InMemoryTodoRepository` 實作這份合約，資料放在記憶體裡的陣列。",
      changes: [
        { actor: "implements", opacity: 1 },
        { actor: "implements-label", opacity: 1, at: "with" },
        { actor: "impl", opacity: 1 },
        { actor: "to-store", opacity: 1 },
        { actor: "slot-1", opacity: 1 },
        { actor: "slot-2", opacity: 1, at: "with" },
        { actor: "slot-3", opacity: 1, at: "with" },
        { actor: "array-label", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "`JsonFileTodoRepository` 也實作同一份合約，資料存在 `todos.json`。",
      changes: [
        { actor: "slot-1", opacity: 0 },
        { actor: "slot-2", opacity: 0, at: "with" },
        { actor: "slot-3", opacity: 0, at: "with" },
        { actor: "array-label", opacity: 0, at: "with" },
        { actor: "impl", text: { t: "JsonFileTodoRepository" }, at: "with" },
        { actor: "impl", pulse: true },
        { actor: "json", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "今天多了 `SqliteTodoRepository`：資料存在 `todos.sqlite`，SQL 只寫在這裡。",
      changes: [
        { actor: "json", opacity: 0 },
        {
          actor: "impl",
          text: { t: "SqliteTodoRepository" },
          tone: "active",
          at: "with",
        },
        { actor: "impl", pulse: true },
        { actor: "sqlite", opacity: 1, tone: "active", at: "with" },
      ],
    },
    {
      caption: "`TodoService` 只認識介面，下面換成哪一個實作，它都不用改。",
      changes: [
        { actor: "svc", pulse: true },
        { actor: "svc", tone: "ok" },
        { actor: "repo", pulse: true },
      ],
    },
  ],
};

export default scene;
