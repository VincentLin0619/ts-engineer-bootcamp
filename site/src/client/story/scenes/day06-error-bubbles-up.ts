// Day 06, 「try／catch／finally：錯誤往上找人處理」: typing `add` with no
// title. Calls go down the stack (cli.ts → createTodo → validateTitle), the
// error goes back up through createTodo, which has no try/catch, to the
// catch in cli.ts, which prints the message; the loop then reads the next
// command. The terminal lines follow the lesson's own CLI output.

import type { StoryScene } from "../types.ts";

// Left edge of the three stack frames' boxes (centre x 120, width 176).
const FRAME_X = 120;
const FRAME_W = 176;
// Where the error badge sits on each frame: its top-right corner.
const ERROR_X = 196;

const scene: StoryScene = {
  id: "day06-error-bubbles-up",
  title: "錯誤往上找人處理",
  alt: "左邊由上往下是 cli.ts 的 try 區塊、store.ts 的 createTodo、validation.ts 的 validateTitle。輸入 add 之後，呼叫一層一層往下；validateTitle 丟出錯誤，錯誤往上穿過沒有 try/catch 的 createTodo，回到 cli.ts，剩下的程式都跳過，最後被右邊的 catch (error) 接住，終端機印出「錯誤：標題不可以是空白」，再出現下一個 todo> 提示。",
  floor: null,
  actors: [
    {
      id: "frame-cli",
      kind: "box",
      icon: "terminal",
      x: FRAME_X,
      y: 44,
      w: FRAME_W,
      text: { t: "cli.ts：try" },
    },
    {
      id: "frame-create",
      kind: "box",
      icon: "fn",
      x: FRAME_X,
      y: 150,
      w: FRAME_W,
      text: { t: "createTodo" },
      opacity: 0,
    },
    {
      id: "frame-validate",
      kind: "box",
      icon: "file",
      x: FRAME_X,
      y: 256,
      w: FRAME_W,
      text: { t: "validateTitle" },
      opacity: 0,
    },
    // Calls run down the left side; the error comes back up the right side.
    {
      id: "call-1",
      kind: "arrow",
      x: 90,
      y: 72,
      dx: 0,
      dy: 50,
      text: { t: "1. 呼叫" },
      opacity: 0,
    },
    {
      id: "call-2",
      kind: "arrow",
      x: 90,
      y: 178,
      dx: 0,
      dy: 50,
      text: { t: "2. 呼叫" },
      opacity: 0,
    },
    {
      id: "up-3",
      kind: "arrow",
      x: 176,
      y: 228,
      dx: 0,
      dy: -50,
      tint: "love",
      text: { t: "3. throw" },
      opacity: 0,
    },
    {
      id: "up-4",
      kind: "arrow",
      x: 176,
      y: 122,
      dx: 0,
      dy: -50,
      tint: "love",
      text: { t: "4. 往上" },
      opacity: 0,
    },
    {
      id: "skip-create",
      kind: "label",
      x: 216,
      y: 156,
      size: 13,
      anchor: "start",
      text: { t: "剩下的全部跳過" },
      opacity: 0,
    },
    {
      id: "skip-cli",
      kind: "label",
      x: 216,
      y: 40,
      size: 13,
      anchor: "start",
      text: { t: "剩下的也跳過" },
      opacity: 0,
    },
    {
      id: "caught-5",
      kind: "arrow",
      x: 212,
      y: 58,
      dx: 62,
      dy: 46,
      opacity: 0,
    },
    {
      id: "caught-5-label",
      kind: "label",
      x: 248,
      y: 68,
      size: 13,
      anchor: "start",
      text: { t: "5. 被接住" },
      opacity: 0,
    },
    {
      id: "catch",
      kind: "box",
      icon: "alert",
      x: 372,
      y: 118,
      w: 184,
      text: { t: "catch (error)" },
      opacity: 0,
    },
    {
      id: "next-6",
      kind: "arrow",
      x: 372,
      y: 146,
      dx: 0,
      dy: 22,
      opacity: 0,
    },
    {
      id: "term",
      kind: "terminal",
      x: 372,
      y: 228,
      w: 200,
      rows: 3,
      text: { l1: "todo>" },
    },
    {
      id: "error",
      kind: "badge",
      glyph: "alert",
      x: ERROR_X,
      y: 232,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "在 CLI 輸入 `add`（沒有標題）：`try` 區塊呼叫 `createTodo`。",
      focus: ["frame-cli", "frame-create"],
      changes: [
        { actor: "term", text: { l1: "todo> add" }, typing: true },
        { actor: "frame-cli", tone: "active" },
        { actor: "call-1", opacity: 1 },
        { actor: "frame-create", opacity: 1 },
      ],
    },
    {
      caption: "`createTodo` 呼叫 `validateTitle`，它發現標題是空白。",
      changes: [
        { actor: "call-2", opacity: 1 },
        { actor: "frame-validate", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "`throw new Error`：立刻離開 `validateTitle`，錯誤往上走。",
      changes: [
        { actor: "error", opacity: 1, scale: 1 },
        { actor: "frame-validate", tone: "dim" },
        { actor: "up-3", opacity: 1, at: "with" },
        { actor: "error", y: 126, dur: 900 },
      ],
    },
    {
      caption:
        "回到 `createTodo`：這裡沒有 `try`／`catch`，剩下的程式全部跳過。",
      changes: [
        { actor: "frame-create", tone: "error" },
        { actor: "skip-create", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "錯誤繼續往上，回到 `cli.ts`：`try` 區塊剩下的程式也跳過。",
      changes: [
        { actor: "up-4", opacity: 1 },
        { actor: "error", y: 20, dur: 900, at: "with" },
        { actor: "frame-cli", tone: "error" },
        { actor: "skip-cli", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "被 `catch (error)` 接住，印出「錯誤：標題不可以是空白」。",
      focus: ["catch", "term"],
      changes: [
        { actor: "caught-5", opacity: 1 },
        { actor: "caught-5-label", opacity: 1, at: "with" },
        { actor: "error", x: 288, y: 96, arc: 20, dur: 800 },
        { actor: "catch", opacity: 1, tone: "active" },
        {
          actor: "term",
          text: { l2: { text: "錯誤：標題不可以是空白", tone: "error" } },
        },
      ],
    },
    {
      caption: "錯誤被接住，程式沒有中斷：迴圈繼續，讀下一個指令。",
      changes: [
        { actor: "catch", tone: "none" },
        { actor: "error", opacity: 0, scale: 0.6, at: "with" },
        { actor: "next-6", opacity: 1 },
        { actor: "term", text: { l3: { text: "todo>", tone: "active" } } },
      ],
    },
  ],
};

export default scene;
