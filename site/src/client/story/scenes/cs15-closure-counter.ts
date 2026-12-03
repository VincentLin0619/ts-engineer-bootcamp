// CS 15, 「closure：函式記得它出生時周圍的變數」: what happens when
// `makeCounter()` runs. Its body (the shaded area) creates `count = 0` and an
// arrow function that uses it; the function is returned into `counterA`.
// When the body is gone, `count` stays with the function, and each call to
// `counterA()` moves it on: 1, then 2.

import type { StoryScene } from "../types.ts";

// Where the arrow function and `count` live once makeCounter has returned.
const KEPT = { y: 268, fn: 150, count: 260 } as const;

const scene: StoryScene = {
  id: "cs15-closure-counter",
  title: "closure 帶著 count 走",
  alt: "上方是呼叫 makeCounter() 的標籤，底下的淺色區塊是它的本體：先建立 count = 0，再做出用到 count 的箭頭函式。箭頭函式被回傳到下方，存進 counterA；本體消失後，count 也搬到箭頭函式旁邊。右下呼叫 counterA() 兩次，count 依序變成 1、2，回傳 1、2。",
  height: 340,
  floor: null,
  actors: [
    // makeCounter's body while it runs.
    {
      id: "scope",
      kind: "bar",
      x: 190,
      y: 132,
      w: 320,
      h: 112,
      opacity: 0,
    },
    // count and the function together after makeCounter has returned.
    {
      id: "closure",
      kind: "bar",
      x: 185,
      y: 278,
      w: 232,
      h: 76,
      tint: "foam",
      opacity: 0,
    },
    {
      id: "call",
      kind: "pill",
      x: 150,
      y: 28,
      w: 156,
      text: { t: "呼叫 makeCounter()" },
    },
    {
      id: "run",
      kind: "arrow",
      x: 150,
      y: 45,
      dx: 0,
      dy: 30,
      text: { t: "執行本體" },
      opacity: 0,
    },
    {
      id: "body",
      kind: "label",
      x: 42,
      y: 94,
      size: 13,
      anchor: "start",
      text: { t: "makeCounter 的本體" },
      opacity: 0,
    },
    {
      id: "uses",
      kind: "wire",
      x: 128,
      y: 140,
      dx: 72,
      dy: 0,
      opacity: 0,
    },
    {
      id: "fn",
      kind: "box",
      icon: "fn",
      x: 270,
      y: 140,
      w: 130,
      text: { t: "箭頭函式" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "name",
      kind: "label",
      x: KEPT.fn,
      y: 226,
      size: 15,
      mono: true,
      text: { t: "counterA" },
      opacity: 0,
    },
    {
      id: "count",
      kind: "cell",
      x: 100,
      y: 140,
      text: { v: "0", i: "count" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "call2",
      kind: "pill",
      x: 400,
      y: 230,
      w: 130,
      text: { t: "呼叫 counterA()" },
      opacity: 0,
    },
    {
      id: "result",
      kind: "pill",
      x: 400,
      y: 280,
      w: 90,
      tint: "pine",
      text: { t: "回傳 1" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "呼叫 `makeCounter()`：開始執行它的本體。",
      changes: [
        { actor: "call", tone: "active" },
        { actor: "run", opacity: 1, at: "with" },
        { actor: "scope", opacity: 1 },
        { actor: "body", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "本體先建立 `count = 0`。",
      changes: [{ actor: "count", opacity: 1, scale: 1 }],
    },
    {
      caption: "再做出一個用到 `count` 的箭頭函式。",
      changes: [
        { actor: "fn", opacity: 1, scale: 1 },
        { actor: "uses", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "`makeCounter` 回傳這個箭頭函式，存進 `counterA`。",
      changes: [
        { actor: "uses", opacity: 0 },
        { actor: "fn", x: KEPT.fn, y: KEPT.y, arc: 20 },
        { actor: "name", opacity: 1 },
      ],
    },
    {
      caption: "`makeCounter` 結束了，`count` 卻跟著箭頭函式留下來。",
      focus: ["count", "closure"],
      changes: [
        { actor: "scope", opacity: 0 },
        { actor: "body", opacity: 0, at: "with" },
        { actor: "call", tone: "dim", at: "with" },
        { actor: "run", tone: "dim", at: "with" },
        { actor: "count", x: KEPT.count, y: KEPT.y, arc: 20 },
        { actor: "closure", opacity: 1 },
      ],
    },
    {
      caption: "呼叫 `counterA()`：`count` 從 0 變成 1，回傳 1。",
      changes: [
        { actor: "call2", opacity: 1, tone: "active" },
        { actor: "count", text: { v: "1" }, tone: "active", pulse: true },
        { actor: "result", opacity: 1 },
      ],
    },
    {
      caption: "再呼叫一次：`count` 變成 2，回傳 2。",
      changes: [
        { actor: "call2", pulse: true },
        { actor: "count", text: { v: "2" }, pulse: true },
        { actor: "result", text: { t: "回傳 2" }, pulse: true },
      ],
    },
  ],
};

export default scene;
