// Day 10, 「一個指令怎麼穿過各層」: the user types `done 1`. Calls go down
// the column (CLI, TodoService, TodoRepository); results come back up the
// lane on the right. Found: the copy comes back, Service asks the Todo to
// complete itself, saves it and returns it, and the CLI prints 「已完成」.
// Not found: `undefined` comes back, Service throws TodoNotFoundError and
// the CLI prints 「找不到」. Output lines follow examples/todo/cli.ts.

import type { StoryScene } from "../types.ts";

const COL = 220;
const Y = { cli: 49, service: 150, repo: 236 } as const;
// Calls wait in the gaps between the layers.
const GAP = { upper: 110, lower: 193 } as const;
// Results travel up the lane on the right.
const LANE = 400;

const scene: StoryScene = {
  id: "day10-done-through-layers",
  title: "done 1 穿過各層",
  alt: "使用者在 CLI 輸入 done 1。CLI 呼叫 TodoService 的 complete(1)，Service 呼叫 TodoRepository 的 findById(1)。找到時回傳 todo（複本），Service 請它 complete()、save(todo) 存回去，再把 todo 一層一層回傳，CLI 印出「已完成」。找不到時 Repository 回傳 undefined，Service 丟出 TodoNotFoundError，CLI 接住並印出「找不到」。",
  actors: [
    { id: "user", kind: "person", x: 44, y: 226, text: { label: "使用者" } },
    {
      id: "cli-name",
      kind: "label",
      x: 120,
      y: Y.cli,
      size: 16,
      anchor: "end",
      text: { t: "CLI" },
    },
    { id: "cli", kind: "terminal", x: COL, y: Y.cli, w: 180, rows: 2 },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: COL,
      y: Y.service,
      w: 150,
      text: { t: "TodoService" },
    },
    {
      id: "repo",
      kind: "box",
      icon: "contract",
      x: COL,
      y: Y.repo,
      w: 172,
      text: { t: "TodoRepository" },
    },
    {
      id: "call-1",
      kind: "pill",
      x: COL,
      y: GAP.upper - 16,
      w: 100,
      tint: "foam",
      text: { t: "complete(1)" },
      opacity: 0,
    },
    {
      id: "call-2",
      kind: "pill",
      x: COL,
      y: GAP.lower - 16,
      w: 100,
      tint: "foam",
      text: { t: "findById(1)" },
      opacity: 0,
    },
    // The Todo: the copy Repository hands out, which completes itself.
    {
      id: "todo",
      kind: "card",
      x: LANE,
      y: Y.repo,
      w: 120,
      rows: 1,
      tint: "pine",
      text: { tag: "todo（複本）", r1: "done: false" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "none",
      kind: "pill",
      x: LANE,
      y: Y.repo,
      w: 90,
      tint: "pine",
      text: { t: "undefined" },
      opacity: 0,
    },
    {
      id: "thrown",
      kind: "pill",
      x: 384,
      y: Y.service,
      w: 144,
      tint: "love",
      text: { t: "TodoNotFoundError" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "使用者輸入 `done 1`，CLI 要把文字指令變成方法呼叫。",
      changes: [
        { actor: "cli", text: { l1: "> done 1" }, typing: true },
        { actor: "cli", tone: "active" },
      ],
    },
    {
      caption: "呼叫一層一層往下：`complete(1)`，再 `findById(1)`。",
      changes: [
        { actor: "cli", tone: "none" },
        { actor: "call-1", opacity: 1, dur: 200, at: "with" },
        { actor: "call-1", y: GAP.upper, dur: 500 },
        { actor: "service", pulse: true },
        { actor: "call-2", opacity: 1, dur: 200 },
        { actor: "call-2", y: GAP.lower, dur: 500 },
        { actor: "repo", pulse: true },
      ],
    },
    {
      caption: "找到了：Repository 回傳 `todo`（複本）給 Service。",
      changes: [
        { actor: "todo", opacity: 1, dur: 200 },
        { actor: "todo", y: Y.service, scale: 1, dur: 800 },
        { actor: "service", pulse: true },
      ],
    },
    {
      caption: "Service 請 `Todo` 自己改：`todo.complete()`，再 `save(todo)`。",
      changes: [
        {
          actor: "todo",
          text: { r1: { text: "done: true", tone: "active" } },
          typing: true,
        },
        { actor: "todo", text: { tag: "save(todo)" }, at: 1000 },
        { actor: "todo", y: Y.repo, dur: 800 },
        { actor: "repo", pulse: true },
      ],
    },
    {
      caption: "結果一層一層往回：Service 把 `todo` 回傳給 CLI。",
      changes: [
        { actor: "todo", text: { tag: "回傳 todo" } },
        { actor: "todo", y: Y.service, dur: 600 },
        { actor: "todo", y: Y.cli, dur: 600 },
      ],
    },
    {
      caption: "CLI 印出「已完成」那一行。",
      changes: [
        {
          actor: "cli",
          text: { l2: { text: "已完成 [x] #1 …", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "找不到時：Repository 回傳 `undefined`。",
      focus: ["none", "service"],
      changes: [
        { actor: "todo", opacity: 0 },
        { actor: "cli", text: { l2: "" }, at: "with" },
        { actor: "none", opacity: 1, dur: 200 },
        { actor: "none", y: Y.service, dur: 800 },
        { actor: "service", pulse: true },
      ],
    },
    {
      caption:
        "Service 丟出 `TodoNotFoundError`，CLI 接住，印出「找不到」那一行。",
      changes: [
        { actor: "none", opacity: 0 },
        { actor: "thrown", opacity: 1, dur: 200 },
        { actor: "thrown", y: Y.cli, dur: 800 },
        {
          actor: "cli",
          text: { l2: { text: "找不到 #1，…", tone: "error" } },
          typing: true,
        },
      ],
    },
  ],
};

export default scene;
