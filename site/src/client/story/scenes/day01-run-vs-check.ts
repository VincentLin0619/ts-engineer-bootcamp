// Day 01, 「TypeScript 是什麼」: the two roads from one .ts file. `bun run`
// strips the types and runs the program, type error and all; `bun check`
// reads the file, reports the error with its line, and runs nothing.
// Uses examples/04-type-errors.ts from 「步驟 4：看懂型別錯誤」.

import type { StoryScene } from "../types.ts";

const ERROR_LINE = 'completedDays = "three";';

const scene: StoryScene = {
  id: "day01-run-vs-check",
  title: "同一個檔案，兩個指令",
  alt: "左邊是你，上面是檔案 04-type-errors.ts 和代表引擎的齒輪，右下是終端機。打 bun run 時，檔案變成 JavaScript 交給引擎，終端機印出 three1；打 bun check 時，放大鏡檢查檔案，終端機列出第 13 行的錯誤 TS2322，引擎沒有執行。",
  actors: [
    { id: "you", kind: "person", x: 48, y: 226, text: { label: "你" } },
    {
      id: "file",
      kind: "file",
      x: 178,
      y: 74,
      w: 216,
      rows: 2,
      text: {
        name: "04-type-errors.ts",
        badge: "TS",
        l1: "let completedDays = 0;",
        l2: ERROR_LINE,
      },
      opacity: 0,
      scale: 0.94,
    },
    { id: "squiggle", kind: "squiggle", x: 176, y: 107, w: 186, opacity: 0 },
    { id: "lens", kind: "lens", x: 98, y: 96, opacity: 0 },
    {
      id: "flaw",
      kind: "badge",
      glyph: "alert",
      x: 282,
      y: 30,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "engine",
      kind: "box",
      icon: "gear",
      x: 402,
      y: 74,
      w: 118,
      text: { t: "引擎" },
    },
    {
      id: "skipped",
      kind: "label",
      x: 402,
      y: 118,
      size: 14,
      text: { t: "沒有執行" },
      opacity: 0,
    },
    {
      id: "js",
      kind: "pill",
      x: 178,
      y: 74,
      w: 48,
      text: { t: "JS" },
      opacity: 0,
    },
    { id: "term", kind: "terminal", x: 323, y: 212, w: 290, rows: 3 },
    {
      // Beside the output `three1`, clear of the command line above it.
      id: "huh",
      kind: "bubble",
      x: 276,
      y: 229,
      w: 44,
      text: { t: "?" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "tip",
      kind: "bubble",
      x: 102,
      y: 146,
      w: 140,
      text: { t: "先 check 再 run" },
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption:
        '`04-type-errors.ts` 故意放了一個型別錯誤：把文字 `"three"` 放進要數字的變數。',
      changes: [
        { actor: "file", opacity: 1, scale: 1 },
        {
          actor: "file",
          text: { l2: { text: ERROR_LINE, tone: "active" } },
          at: 700,
        },
      ],
    },
    {
      caption:
        "打 `bun run`：型別在執行前被整個拿掉，檔案變成 JavaScript 交給引擎。",
      focus: ["term", "engine"],
      changes: [
        {
          actor: "term",
          text: { l1: "$ bun run 04-type-errors.ts" },
          typing: true,
        },
        {
          actor: "file",
          text: { badge: { text: "JS", tone: "active" }, l2: ERROR_LINE },
        },
        { actor: "js", opacity: 1, dur: 200 },
        // Handed to the engine: it lands on top of the engine's box.
        { actor: "js", x: 402, y: 36, arc: 30, dur: 900 },
        { actor: "engine", tone: "active", pulse: true },
      ],
    },
    {
      caption:
        "程式照樣跑完，還印出不合理的 `three1`：`bun run` 不會檢查型別。",
      focus: ["term", "engine"],
      changes: [
        { actor: "js", opacity: 0, scale: 0.6 },
        { actor: "term", text: { l2: "three1" }, at: "with" },
        { actor: "engine", tone: "none", at: "with" },
        { actor: "huh", opacity: 1, scale: 1, at: 500 },
      ],
    },
    {
      caption:
        "改打 `bun check`：TypeScript 讀這個檔案、比對型別，不執行程式。",
      focus: ["file", "lens"],
      changes: [
        { actor: "huh", opacity: 0, scale: 0.6 },
        { actor: "js", x: 178, y: 74, scale: 1, dur: 10, at: "with" },
        {
          actor: "term",
          text: { l1: "$ bun check 04-type-errors.ts", l2: "", l3: "" },
          typing: true,
        },
        { actor: "file", text: { badge: "TS" }, at: "with" },
        { actor: "engine", tone: "dim", at: "with" },
        { actor: "skipped", opacity: 1 },
        { actor: "lens", opacity: 1, at: "with" },
        { actor: "lens", x: 262, dur: 1100 },
      ],
    },
    {
      caption:
        "它列出錯在哪裡：`TS2322` 是錯誤代碼，`:13:1` 是第 13 行第 1 個字。",
      focus: ["term"],
      changes: [
        { actor: "lens", opacity: 0 },
        {
          actor: "term",
          text: {
            l2: { text: "error: TS2322", tone: "error" },
            l3: { text: "at 04-type-errors.ts:13:1", tone: "error" },
          },
        },
        {
          actor: "file",
          text: { l2: { text: ERROR_LINE, tone: "error" } },
          at: "with",
        },
        { actor: "squiggle", opacity: 1, at: "with" },
        { actor: "flaw", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "專業的做法是兩個都跑：先 `bun check` 確認沒有型別錯誤，再 `bun run`。",
      changes: [
        { actor: "tip", opacity: 1, scale: 1 },
        { actor: "you", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
