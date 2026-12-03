// CS 15, 「混著用：什麼時候用哪一種」: functional core, imperative shell in
// Day 10's Todo CLI. The user types `done 1`; the CLI calls
// `TodoService.complete(1)`, which reads and writes through the Repository;
// the CLI hands a todo to the pure `formatTodo`, gets one line of text back
// and prints it. Reading input and printing output stay in the CLI.

import type { StoryScene } from "../types.ts";

// Centre of the CLI column and of the core column on the right.
const CLI_X = 165;
const CORE_X = 400;
// Where the token handed to formatTodo lands: on the top edge of its box.
const ON_FORMAT = { x: CORE_X, y: 236 } as const;
// Row 2 of the terminal, where the returned line arrives.
const TERM_ROW2 = { x: CLI_X, y: 129 } as const;

const scene: StoryScene = {
  id: "cs15-functional-core",
  title: "副作用集中在最外層",
  alt: "左邊是使用者和 CLI（cli.ts）的終端機，下面標著 prompt、console.log。使用者打 done 1；CLI 呼叫右上的 TodoService 的 complete(1)，TodoService 透過 Repository 的 findById、save 讀寫資料；CLI 把一筆 todo 交給右下的純函式 formatTodo，拿回一行文字，再印給使用者。最後 CLI 周圍亮起「副作用集中在這裡」。",
  floor: null,
  actors: [
    // The imperative shell around the CLI, shown in the last beat.
    {
      id: "shell",
      kind: "bar",
      x: CLI_X,
      y: 120,
      w: 180,
      h: 196,
      opacity: 0,
    },
    { id: "user", kind: "person", x: 42, y: 150, text: { label: "使用者" } },
    {
      id: "cli-name",
      kind: "label",
      x: CLI_X,
      y: 40,
      size: 14,
      text: { t: "CLI（cli.ts）" },
    },
    { id: "term", kind: "terminal", x: CLI_X, y: 105, w: 120, rows: 2 },
    {
      id: "io",
      kind: "pill",
      x: CLI_X,
      y: 172,
      w: 160,
      text: { t: "prompt、console.log" },
    },
    {
      id: "shell-note",
      kind: "label",
      x: CLI_X,
      y: 204,
      size: 13,
      text: { t: { text: "副作用集中在這裡", tone: "active" } },
      opacity: 0,
    },
    {
      id: "complete",
      kind: "arrow",
      x: 232,
      y: 80,
      dx: 88,
      dy: 0,
      text: { t: "① complete(1)" },
      opacity: 0,
    },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: CORE_X,
      y: 84,
      w: 148,
      text: { t: "TodoService" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "service-note",
      kind: "label",
      x: CORE_X,
      y: 46,
      size: 13,
      text: { t: "不碰輸入輸出" },
      opacity: 0,
    },
    {
      id: "rw",
      kind: "arrow",
      x: CORE_X,
      y: 114,
      dx: 0,
      dy: 26,
      text: { t: "findById、save" },
      opacity: 0,
    },
    {
      id: "repo",
      kind: "box",
      icon: "db",
      x: CORE_X,
      y: 170,
      w: 148,
      text: { t: "Repository" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "repo-note",
      kind: "label",
      x: 316,
      y: 176,
      size: 13,
      anchor: "end",
      text: { t: "讀寫資料" },
      opacity: 0,
    },
    {
      id: "format",
      kind: "box",
      icon: "fn",
      x: CORE_X,
      y: 260,
      w: 148,
      text: { t: "formatTodo" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "format-note",
      kind: "label",
      x: 316,
      y: 266,
      size: 13,
      anchor: "end",
      text: { t: { text: "純函式", tone: "ok" } },
      opacity: 0,
    },
    // One todo handed from the CLI to formatTodo.
    {
      id: "todo",
      kind: "pill",
      x: 268,
      y: 150,
      w: 80,
      text: { t: "一筆 todo" },
      opacity: 0,
    },
    // The line formatTodo returns (a response, so pine).
    {
      id: "line",
      kind: "pill",
      x: ON_FORMAT.x,
      y: ON_FORMAT.y,
      w: 80,
      tint: "pine",
      text: { t: "一行文字" },
      opacity: 0,
    },
    // The printed line in the terminal.
    {
      id: "printed",
      kind: "lines",
      x: 157,
      y: TERM_ROW2.y,
      w: 76,
      widths: [1],
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "使用者打字 `done 1`，CLI 用 `prompt` 讀進來。",
      changes: [
        { actor: "user", pulse: true },
        { actor: "term", text: { l1: "> done 1" }, typing: true },
      ],
    },
    {
      caption: "① CLI 呼叫 `TodoService` 的 `complete(1)`，它不碰輸入輸出。",
      changes: [
        { actor: "complete", opacity: 1, tone: "active" },
        { actor: "service", opacity: 1, scale: 1 },
        { actor: "service-note", opacity: 1 },
      ],
    },
    {
      caption: "`TodoService` 透過 Repository 的 `findById`、`save` 讀寫資料。",
      changes: [
        { actor: "complete", tone: "none" },
        { actor: "rw", opacity: 1, tone: "active", at: "with" },
        { actor: "repo", opacity: 1, scale: 1 },
        { actor: "repo-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "② CLI 把一筆 todo 交給 `formatTodo`，它是純函式。",
      changes: [
        { actor: "rw", tone: "none" },
        { actor: "format", opacity: 1, scale: 1, at: "with" },
        { actor: "format-note", opacity: 1 },
        { actor: "todo", opacity: 1, dur: 200 },
        { actor: "todo", x: ON_FORMAT.x, y: ON_FORMAT.y, arc: 30, dur: 900 },
        { actor: "format", tone: "active", pulse: true },
      ],
    },
    {
      caption: "`formatTodo` 回傳一行文字給 CLI。",
      focus: ["line"],
      changes: [
        { actor: "todo", opacity: 0 },
        { actor: "format", tone: "none", at: "with" },
        { actor: "line", opacity: 1, dur: 200 },
        { actor: "line", x: TERM_ROW2.x, y: TERM_ROW2.y, arc: 30, dur: 1000 },
      ],
    },
    {
      caption: "③ CLI 用 `console.log` 印出那一行給使用者。",
      changes: [
        { actor: "line", opacity: 0 },
        { actor: "printed", opacity: 1, tone: "ok", at: "with" },
        { actor: "user", pulse: true },
      ],
    },
    {
      caption: "讀輸入、印輸出都在 CLI：副作用集中在最外層。",
      changes: [
        { actor: "shell", opacity: 1 },
        { actor: "shell-note", opacity: 1, at: "with" },
        { actor: "io", tone: "active", pulse: true },
      ],
    },
  ],
};

export default scene;
