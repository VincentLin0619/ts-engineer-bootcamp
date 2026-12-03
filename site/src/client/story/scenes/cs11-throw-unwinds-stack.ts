// CS 11, 「call stack 就是一個堆疊」: brewTea throws, the error passes down
// the call stack. brewTea and makeDrink are popped (makeDrink's second line
// never runs) until takeOrder's catch handles it, and takeOrder ends
// normally. Function names and output are the lesson's example.

import type { StoryScene } from "../types.ts";

const FRAME_X = 100;
// Height of each call on the stack, bottom first.
const SLOT = { takeOrder: 226, makeDrink: 178, brewTea: 130 } as const;
// The error travels down beside the stack.
const ERROR_X = 250;
const CATCH = { x: 380, y: SLOT.takeOrder } as const;

const scene: StoryScene = {
  id: "cs11-throw-unwinds-stack",
  title: "錯誤沿著 call stack 往下交",
  alt: "左邊的 call stack 由下往上是 takeOrder、makeDrink、brewTea，右上是終端機。brewTea 印出一行後丟出錯誤，它被 pop 掉；錯誤交給 makeDrink，makeDrink 沒有 catch，也被 pop 掉，後面的程式不會執行；錯誤再交給有 catch 的 takeOrder，在 catch 裡印出「接住了」，takeOrder 正常結束。",
  floor: 250,
  actors: [
    {
      id: "stack-label",
      kind: "label",
      x: FRAME_X,
      y: 88,
      size: 14,
      text: { t: "call stack" },
    },
    {
      id: "take-order",
      kind: "cell",
      x: FRAME_X,
      y: 60,
      w: 140,
      text: { v: "takeOrder" },
      opacity: 0,
    },
    {
      id: "make-drink",
      kind: "cell",
      x: FRAME_X,
      y: 60,
      w: 140,
      text: { v: "makeDrink" },
      opacity: 0,
    },
    {
      id: "brew-tea",
      kind: "cell",
      x: FRAME_X,
      y: 60,
      w: 140,
      text: { v: "brewTea" },
      opacity: 0,
    },
    {
      id: "skipped",
      kind: "label",
      x: FRAME_X,
      y: SLOT.makeDrink,
      size: 13,
      text: { t: "後面的程式不會執行" },
      opacity: 0,
    },
    { id: "term", kind: "terminal", x: 330, y: 56, w: 250, rows: 2 },
    {
      id: "catch",
      kind: "box",
      icon: "check",
      x: CATCH.x,
      y: CATCH.y,
      w: 112,
      text: { t: "catch" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "error",
      kind: "pill",
      x: ERROR_X,
      y: SLOT.brewTea,
      w: 134,
      tint: "love",
      text: { t: 'Error("茶葉沒了")' },
      opacity: 0,
    },
    {
      id: "done",
      kind: "badge",
      glyph: "check",
      x: 186,
      y: 204,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "call stack 由下往上疊著 `takeOrder`、`makeDrink`、`brewTea`。",
      changes: [
        { actor: "take-order", opacity: 1, dur: 200 },
        { actor: "take-order", y: SLOT.takeOrder, dur: 500 },
        { actor: "make-drink", opacity: 1, dur: 200 },
        { actor: "make-drink", y: SLOT.makeDrink, dur: 500 },
        { actor: "brew-tea", opacity: 1, dur: 200 },
        { actor: "brew-tea", y: SLOT.brewTea, dur: 500 },
      ],
    },
    {
      caption: "`brewTea` 印出一行，接著丟出錯誤，立刻停下來。",
      focus: ["term", "error"],
      changes: [
        { actor: "brew-tea", tone: "active" },
        {
          actor: "term",
          text: { l1: "brewTea：茶葉沒了，丟出錯誤" },
          typing: true,
        },
        { actor: "brew-tea", tone: "error" },
        { actor: "error", opacity: 1, at: "with" },
        { actor: "error", pulse: true },
      ],
    },
    {
      caption: "pop 掉 `brewTea`，錯誤交給下面的 `makeDrink`。",
      changes: [
        { actor: "brew-tea", y: SLOT.brewTea - 30, opacity: 0, dur: 500 },
        { actor: "error", y: SLOT.makeDrink, dur: 600 },
        { actor: "make-drink", tone: "error" },
      ],
    },
    {
      caption: "`makeDrink` 沒有 `catch`：也被 pop 掉，後面的程式不會執行。",
      changes: [
        { actor: "make-drink", y: SLOT.makeDrink - 30, opacity: 0, dur: 500 },
        { actor: "skipped", opacity: 1 },
      ],
    },
    {
      caption: "錯誤再往下交：`takeOrder` 有 `catch`。",
      changes: [
        { actor: "skipped", opacity: 0 },
        { actor: "error", y: SLOT.takeOrder, dur: 600, at: "with" },
        { actor: "catch", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "在 `takeOrder` 的 `catch` 裡處理錯誤，印出「接住了」。",
      changes: [
        { actor: "error", x: CATCH.x, scale: 0.6, dur: 600 },
        { actor: "error", opacity: 0 },
        { actor: "catch", tone: "active", at: "with" },
        {
          actor: "term",
          text: { l2: "takeOrder：接住了「茶葉沒了」" },
          typing: true,
        },
      ],
    },
    {
      caption: "處理完就繼續往下執行，`takeOrder` 正常結束。",
      focus: ["take-order", "done"],
      changes: [
        { actor: "catch", tone: "none" },
        { actor: "take-order", tone: "ok", at: "with" },
        { actor: "done", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
