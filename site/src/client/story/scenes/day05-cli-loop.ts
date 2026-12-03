// Day 05, 「7. 互動式 CLI：prompt() 與指令迴圈」: the command loop of the
// Todo CLI. Every line goes through the same steps (prompt, the null/quit
// check, parseCommand, the switch on the command name) and then back to the
// prompt. One lap per command: add, list, done, rm, another name, quit.
// The five branches share one action pill and one arrow back to the prompt.

import type { StoryScene } from "../types.ts";

// Centre line of the loop.
const MID = 220;

const scene: StoryScene = {
  id: "day05-cli-loop",
  title: "Todo CLI 的指令迴圈",
  alt: "中間由上到下是：開始時 todos 是空陣列、prompt 顯示 todo>、檢查是不是 null 或 quit、parseCommand、依指令名稱分派。依序輸入 add 買牛奶、list、done 1、rm 1 和其他指令，分別執行 createTodo、逐筆印出 formatTodo、updateTodo、deleteTodo、印出不認識的指令，左邊的 todos 跟著改變，每次做完都回到 prompt；最後讀到 quit，印出再見，程式結束。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "start",
      kind: "pill",
      x: MID,
      y: 25,
      w: 150,
      tint: "muted",
      text: { t: "開始：todos = []" },
    },
    { id: "to-prompt", kind: "arrow", x: MID, y: 40, dx: 0, dy: 24 },
    {
      id: "prompt",
      kind: "pill",
      x: MID,
      y: 78,
      w: 170,
      tint: "foam",
      text: { t: "prompt：todo>" },
    },
    // The array the commands change.
    {
      id: "todos",
      kind: "card",
      x: 66,
      y: 262,
      w: 122,
      rows: 1,
      tint: "gold",
      text: { tag: "todos", r1: "[]" },
    },
    {
      id: "to-check",
      kind: "arrow",
      x: MID,
      y: 93,
      dx: 0,
      dy: 23,
      opacity: 0,
    },
    {
      id: "check",
      kind: "box",
      icon: "branch",
      x: MID,
      y: 142,
      w: 166,
      text: { t: "null 或 quit？" },
      opacity: 0,
    },
    {
      id: "to-end",
      kind: "arrow",
      x: 135,
      y: 142,
      dx: -25,
      dy: 0,
      text: { t: "是" },
      opacity: 0,
    },
    {
      id: "end",
      kind: "pill",
      x: 56,
      y: 142,
      w: 104,
      tint: "muted",
      text: { t: "印出再見，結束" },
      opacity: 0,
    },
    {
      id: "to-parse",
      kind: "arrow",
      x: MID,
      y: 168,
      dx: 0,
      dy: 21,
      text: { t: "否" },
      opacity: 0,
    },
    {
      id: "parse",
      kind: "pill",
      x: MID,
      y: 206,
      w: 170,
      text: { t: "parseCommand" },
      opacity: 0,
    },
    {
      id: "to-switch",
      kind: "arrow",
      x: MID,
      y: 221,
      dx: 0,
      dy: 23,
      opacity: 0,
    },
    {
      id: "switch",
      kind: "box",
      icon: "branch",
      x: MID,
      y: 270,
      w: 168,
      text: { t: "指令名稱是？" },
      opacity: 0,
    },
    {
      id: "to-action",
      kind: "arrow",
      x: MID,
      y: 296,
      dx: 0,
      dy: 23,
      opacity: 0,
    },
    // One pill for the five branches: its text is the branch taken.
    {
      id: "action",
      kind: "pill",
      x: MID,
      y: 334,
      w: 200,
      opacity: 0,
    },
    // Every branch goes back to the prompt.
    {
      id: "back",
      kind: "arrow",
      x: 324,
      y: 326,
      dx: -14,
      dy: -240,
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "`prompt` 讀到一行 `add 買牛奶`：先檢查是不是 `null` 或 `quit`。",
      changes: [
        {
          actor: "prompt",
          text: { t: "todo> add 買牛奶" },
          typing: true,
        },
        { actor: "to-check", opacity: 1, tone: "active" },
        { actor: "check", opacity: 1 },
      ],
    },
    {
      caption: "都不是：`parseCommand` 拆成指令名稱 `add` 與參數 `買牛奶`。",
      changes: [
        { actor: "to-check", tone: "none" },
        { actor: "to-parse", opacity: 1, tone: "active", at: "with" },
        { actor: "parse", opacity: 1 },
        { actor: "to-switch", opacity: 1 },
        { actor: "switch", opacity: 1 },
      ],
    },
    {
      caption: "指令名稱是 `add`：`todos = createTodo(...)`，陣列多了 #1。",
      changes: [
        { actor: "to-parse", tone: "none" },
        {
          actor: "to-action",
          opacity: 1,
          tone: "active",
          text: { t: "add" },
          at: "with",
        },
        {
          actor: "action",
          opacity: 1,
          text: { t: "todos = createTodo(...)" },
        },
        {
          actor: "todos",
          text: { r1: { text: "[ ] #1 買牛奶", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption:
        "做完回到 `prompt` 讀下一行：`list` 逐筆印出 `formatTodo(todo)`。",
      focus: ["back", "action"],
      changes: [
        { actor: "todos", text: { r1: "[ ] #1 買牛奶" } },
        { actor: "back", opacity: 1, tone: "active", at: "with" },
        { actor: "prompt", text: { t: "todo> list" }, typing: true },
        { actor: "to-action", text: { t: "list" } },
        { actor: "action", text: { t: "逐筆印出 formatTodo(todo)" } },
        { actor: "action", pulse: true },
      ],
    },
    {
      caption: "`done 1`：`todos = updateTodo(...)`，#1 標成完成。",
      focus: ["to-action", "action", "todos"],
      changes: [
        { actor: "back", tone: "none" },
        { actor: "prompt", text: { t: "todo> done 1" }, at: "with" },
        { actor: "to-action", text: { t: "done" }, at: "with" },
        { actor: "action", text: { t: "todos = updateTodo(...)" } },
        { actor: "action", pulse: true },
        {
          actor: "todos",
          text: { r1: { text: "[x] #1 買牛奶", tone: "ok" } },
        },
      ],
    },
    {
      caption: "`rm 1`：`todos = deleteTodo(...)`，陣列又變回空的。",
      focus: ["to-action", "action", "todos"],
      changes: [
        { actor: "prompt", text: { t: "todo> rm 1" } },
        { actor: "to-action", text: { t: "rm" }, at: "with" },
        { actor: "action", text: { t: "todos = deleteTodo(...)" } },
        { actor: "action", pulse: true },
        { actor: "todos", text: { r1: { text: "[]", tone: "ok" } } },
      ],
    },
    {
      caption: "其他指令名稱：印出「不認識的指令」，再回到 `prompt`。",
      focus: ["to-action", "action"],
      changes: [
        { actor: "todos", text: { r1: "[]" } },
        { actor: "prompt", text: { t: "todo> <其他>" }, at: "with" },
        { actor: "to-action", text: { t: "其他" }, at: "with" },
        { actor: "action", text: { t: "印出：不認識的指令" } },
        { actor: "action", pulse: true },
      ],
    },
    {
      caption: "讀到 `quit` 或 `null`：印出再見，程式結束。",
      changes: [
        { actor: "prompt", text: { t: "todo> quit" }, typing: true },
        { actor: "check", tone: "active", pulse: true },
        { actor: "to-end", opacity: 1, tone: "active" },
        { actor: "end", opacity: 1 },
      ],
    },
  ],
};

export default scene;
