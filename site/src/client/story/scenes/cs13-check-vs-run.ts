// CS 13, 「檢查意思：型別檢查」: what `bun check` and `bun run` do with
// `try.ts`. Both first cut the text into tokens and build the tree; a syntax
// error stops both. Without one, `bun check` type-checks, lists the type
// errors and ends; `bun run` strips the types unchecked and hands the
// program to JavaScriptCore.

import type { StoryScene } from "../types.ts";

// The bun check column on the left; syntax errors and bun run to the right.
const COL = 120;
const RUN_X = 332;
const ROW = { src: 36, parse: 132, check: 222, end: 312 } as const;

const scene: StoryScene = {
  id: "cs13-check-vs-run",
  title: "bun check 和 bun run 走的路",
  alt: "try.ts 是一段文字。兩個指令都先斷詞、分析結構；有語法錯誤時，兩個指令都停下來，回報語法錯誤。沒有語法錯誤時，bun check 做型別檢查，列出型別錯誤就結束，不執行；bun run 拿掉型別、不檢查，交給 JavaScriptCore 執行程式。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "src",
      kind: "box",
      icon: "file",
      x: COL,
      y: ROW.src,
      w: 110,
      text: { t: "try.ts" },
    },
    {
      id: "src-note",
      kind: "label",
      x: COL + 65,
      y: ROW.src,
      size: 14,
      anchor: "start",
      text: { t: "一段文字" },
    },
    {
      id: "to-parse",
      kind: "arrow",
      x: COL,
      y: ROW.src + 28,
      dx: 0,
      dy: 40,
      text: { t: "兩個指令都先做" },
      opacity: 0,
    },
    {
      id: "parse",
      kind: "box",
      icon: "gear",
      x: COL,
      y: ROW.parse,
      w: 170,
      text: { t: "斷詞、分析結構" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-syntax",
      kind: "arrow",
      x: COL + 89,
      y: ROW.parse,
      dx: 76,
      dy: 0,
      text: { t: "有語法錯誤" },
      opacity: 0,
    },
    {
      id: "syntax",
      kind: "box",
      icon: "alert",
      x: 367,
      y: ROW.parse,
      w: 156,
      text: { t: "回報語法錯誤" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "syntax-note",
      kind: "label",
      x: 367,
      y: ROW.parse + 38,
      size: 13,
      text: { t: "兩個指令都停下來" },
      opacity: 0,
    },
    {
      id: "to-check",
      kind: "arrow",
      x: COL,
      y: ROW.parse + 28,
      dx: 0,
      dy: 36,
      text: { t: "bun check" },
      opacity: 0,
    },
    {
      id: "check",
      kind: "box",
      icon: "check",
      x: COL,
      y: ROW.check,
      w: 124,
      text: { t: "型別檢查" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-stop",
      kind: "arrow",
      x: COL,
      y: ROW.check + 28,
      dx: 0,
      dy: 36,
      text: { t: "列出型別錯誤" },
      opacity: 0,
    },
    {
      id: "stop",
      kind: "box",
      icon: "terminal",
      x: COL,
      y: ROW.end,
      w: 156,
      text: { t: "結束，不執行" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-strip",
      kind: "arrow",
      x: COL + 80,
      y: ROW.parse + 28,
      dx: 45,
      dy: 36,
      side: "right",
      text: { t: "bun run" },
      opacity: 0,
    },
    {
      id: "strip",
      kind: "box",
      icon: "contract",
      x: RUN_X,
      y: ROW.check,
      w: 184,
      text: { t: "拿掉型別，不檢查" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-run",
      kind: "arrow",
      x: RUN_X,
      y: ROW.check + 28,
      dx: 0,
      dy: 36,
      text: { t: "交給 JavaScriptCore" },
      opacity: 0,
    },
    {
      id: "run",
      kind: "box",
      icon: "gear",
      x: RUN_X,
      y: ROW.end,
      w: 124,
      text: { t: "執行程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "tip",
      kind: "pill",
      x: 370,
      y: 60,
      w: 192,
      tone: "ok",
      text: { t: "先 bun check，再 bun run" },
      opacity: 0,
      scale: 0.8,
    },
  ],
  beats: [
    {
      caption: "兩個指令都先做同一件事：把 `try.ts` 斷詞、分析結構。",
      changes: [
        { actor: "to-parse", opacity: 1, tone: "active" },
        { actor: "parse", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "有語法錯誤時，兩個指令都停下來，回報語法錯誤。",
      focus: ["to-syntax", "syntax"],
      changes: [
        { actor: "to-parse", tone: "none" },
        { actor: "to-syntax", opacity: 1, tone: "active", at: "with" },
        { actor: "syntax", opacity: 1, scale: 1 },
        { actor: "syntax-note", opacity: 1 },
      ],
    },
    {
      caption: "沒有語法錯誤，`bun check` 接著做型別檢查。",
      changes: [
        { actor: "to-syntax", tone: "none" },
        { actor: "to-check", opacity: 1, tone: "active", at: "with" },
        { actor: "check", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`bun check` 列出型別錯誤就結束，不執行程式。",
      changes: [
        { actor: "to-check", tone: "none" },
        { actor: "to-stop", opacity: 1, tone: "active", at: "with" },
        { actor: "stop", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`bun run` 不做型別檢查，直接把型別拿掉。",
      focus: ["to-strip", "strip"],
      changes: [
        { actor: "to-stop", tone: "none" },
        { actor: "to-strip", opacity: 1, tone: "active", at: "with" },
        { actor: "strip", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "拿掉型別之後交給 JavaScriptCore，執行程式。",
      changes: [
        { actor: "to-strip", tone: "none" },
        { actor: "to-run", opacity: 1, tone: "active", at: "with" },
        { actor: "run", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "語法錯誤兩個都會停，型別錯誤只有 `bun check` 會發現，所以兩個都跑。",
      changes: [
        { actor: "to-run", tone: "none" },
        { actor: "tip", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
