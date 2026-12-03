// Day 12, 「三個可以互換的 Repository」: what each layer does after typing
// `done 1` in the CLI. The four layers are stacked top to bottom; calls go
// down as solid arrows, answers come back up on dotted pine wires, and the
// message of each step is written beside the gap it crosses.

import type { ActorSpec, StoryScene } from "../types.ts";

const X = 118;
// Middle of the gap between two layers: cli/service, service/repo, repo/db.
const GAP = [73, 151, 229] as const;
const DOWN_X = X - 20;
const UP_X = X + 20;
const TEXT_X = 236;

/** A message written beside a gap, hidden until its beat. */
function message(id: string, y: number, t: string): ActorSpec {
  return {
    id,
    kind: "label",
    x: TEXT_X,
    y,
    size: 13,
    anchor: "start",
    mono: true,
    text: { t },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "day12-complete-flow",
  title: "輸入 done 1 之後",
  alt: "由上往下是 cli.ts、TodoService、SqliteTodoRepository、SQLite 資料庫。cli.ts 呼叫 complete(1)；TodoService 呼叫 findById(1)，Repository 執行 SELECT 並綁定 1；資料庫回一列 done 是 0，Repository 轉成 done 是 false 的 Todo 物件；TodoService 呼叫 todo.complete()；save(todo) 讓 Repository 執行 UPDATE；資料庫回 changes 是 1，Repository 回報存好了；最後 done 是 true 的 Todo 物件回到 cli.ts。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "cli",
      kind: "box",
      icon: "terminal",
      x: X,
      y: 34,
      w: 120,
      text: { t: "cli.ts" },
    },
    {
      id: "svc",
      kind: "box",
      icon: "gear",
      x: X,
      y: 112,
      w: 150,
      text: { t: "TodoService" },
    },
    {
      id: "repo",
      kind: "box",
      icon: "cube",
      x: X,
      y: 190,
      w: 220,
      text: { t: "SqliteTodoRepository" },
    },
    {
      id: "db",
      kind: "box",
      icon: "db",
      x: X,
      y: 268,
      w: 164,
      text: { t: "SQLite 資料庫" },
    },
    // Calls: solid arrows going down through each gap.
    ...GAP.map((y, index): ActorSpec => ({
      id: `down-${index + 1}`,
      kind: "arrow",
      x: DOWN_X,
      y: y - 11,
      dx: 0,
      dy: 22,
      opacity: 0,
    })),
    // Answers: dotted pine wires going up through each gap.
    ...GAP.map((y, index): ActorSpec => ({
      id: `up-${index + 1}`,
      kind: "wire",
      x: UP_X,
      y: y + 11,
      dx: 0,
      dy: -22,
      tint: "pine",
      opacity: 0,
    })),
    message("m-complete", GAP[0], "complete(1)"),
    message("m-find", GAP[1], "findById(1)"),
    message("m-select", GAP[2] - 8, "SELECT ... WHERE id = ?"),
    message("m-bind", GAP[2] + 8, "（綁定 1）"),
    message("m-row", GAP[2], "一列資料，done 是 0"),
    message("m-todo", GAP[1], "Todo 物件，done 是 false"),
    message("m-rule", 112, "todo.complete()"),
    message("m-save", GAP[1], "save(todo)"),
    message("m-update", GAP[2] - 8, "UPDATE todos SET ..."),
    message("m-where", GAP[2] + 8, "WHERE id = ?"),
    message("m-changes", GAP[2], "changes 是 1"),
    message("m-saved", GAP[1], "存好了"),
    message("m-done", GAP[0], "Todo 物件，done 是 true"),
  ],
  beats: [
    {
      caption: "在 CLI 輸入 `done 1`：`cli.ts` 呼叫 `complete(1)`。",
      changes: [
        { actor: "cli", pulse: true },
        { actor: "down-1", opacity: 1, tone: "active" },
        { actor: "m-complete", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`findById(1)`：Repository 執行 `SELECT`，`?` 綁定 1。",
      changes: [
        { actor: "down-1", opacity: 0 },
        { actor: "m-complete", opacity: 0, at: "with" },
        { actor: "down-2", opacity: 1, tone: "active" },
        { actor: "m-find", opacity: 1, at: "with" },
        { actor: "down-3", opacity: 1, tone: "active", at: 700 },
        { actor: "m-select", opacity: 1, at: "with" },
        { actor: "m-bind", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "資料庫回一列，`done` 是 0；Repository 把它轉成 `Todo` 物件。",
      changes: [
        { actor: "down-2", opacity: 0 },
        { actor: "down-3", opacity: 0, at: "with" },
        { actor: "m-find", opacity: 0, at: "with" },
        { actor: "m-select", opacity: 0, at: "with" },
        { actor: "m-bind", opacity: 0, at: "with" },
        { actor: "up-3", opacity: 1, tone: "active" },
        { actor: "m-row", opacity: 1, at: "with" },
        { actor: "up-2", opacity: 1, tone: "active", at: 1000 },
        { actor: "m-todo", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "`TodoService` 呼叫 `todo.complete()`：手上的 `Todo` 標成完成，還沒存回去。",
      changes: [
        { actor: "up-2", opacity: 0 },
        { actor: "up-3", opacity: 0, at: "with" },
        { actor: "m-row", opacity: 0, at: "with" },
        { actor: "m-todo", opacity: 0, at: "with" },
        { actor: "svc", tone: "active", pulse: true },
        { actor: "m-rule", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`save(todo)`：Repository 執行 `UPDATE ... WHERE id = ?`。",
      focus: ["m-save", "m-update"],
      changes: [
        { actor: "svc", tone: "none" },
        { actor: "m-rule", opacity: 0, at: "with" },
        { actor: "down-2", opacity: 1, tone: "active" },
        { actor: "m-save", opacity: 1, at: "with" },
        { actor: "down-3", opacity: 1, tone: "active", at: 900 },
        { actor: "m-update", opacity: 1, at: "with" },
        { actor: "m-where", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "資料庫回 `changes` 是 1（處理了 1 列），Repository 回報存好了。",
      changes: [
        { actor: "down-2", opacity: 0 },
        { actor: "down-3", opacity: 0, at: "with" },
        { actor: "m-save", opacity: 0, at: "with" },
        { actor: "m-update", opacity: 0, at: "with" },
        { actor: "m-where", opacity: 0, at: "with" },
        { actor: "up-3", opacity: 1, tone: "active" },
        { actor: "m-changes", opacity: 1, at: "with" },
        { actor: "up-2", opacity: 1, tone: "active", at: 1000 },
        { actor: "m-saved", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`TodoService` 把 `done` 是 true 的 `Todo` 物件交回 `cli.ts`。",
      focus: ["up-1", "m-done"],
      changes: [
        { actor: "up-2", opacity: 0 },
        { actor: "up-3", opacity: 0, at: "with" },
        { actor: "m-changes", opacity: 0, at: "with" },
        { actor: "m-saved", opacity: 0, at: "with" },
        { actor: "up-1", opacity: 1, tone: "active" },
        {
          actor: "m-done",
          text: { t: { text: "Todo 物件，done 是 true", tone: "ok" } },
          at: "with",
        },
        { actor: "m-done", opacity: 1 },
        { actor: "cli", tone: "ok", pulse: true },
      ],
    },
  ],
};

export default scene;
