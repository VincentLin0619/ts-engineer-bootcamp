// Day 11, 「async 與 await」: what happens when the main program calls
// `makeCoffee()` and awaits it. The function hands the timer to the runtime
// and returns a pending Promise at once; the main program keeps going until
// `await ticket`; when 300 ms are up the function resumes, returns, and the
// Promise is fulfilled with 「熱拿鐵」. Follows the lesson's sequence diagram.

import type { StoryScene } from "../types.ts";

const MAIN_X = 78;
const FN_X = 240;
const RT_X = 402;

const scene: StoryScene = {
  id: "day11-await-coffee",
  title: "呼叫 makeCoffee() 再 await 它",
  alt: "左邊是主程式，中間是函式 makeCoffee()，右邊是 runtime。主程式呼叫 makeCoffee()；函式遇到 await Bun.sleep(300)，請 runtime 計時並暫停，立刻回傳一張 pending 的 Promise 給主程式；主程式繼續做別的事，直到 await ticket 才暫停；300 毫秒到了，函式從 await 的下一行繼續，return 之後 Promise 變成 fulfilled，主程式取出「熱拿鐵」繼續執行。",
  floor: null,
  actors: [
    {
      id: "main",
      kind: "box",
      icon: "entry",
      x: MAIN_X,
      y: 40,
      w: 124,
      text: { t: "主程式" },
    },
    {
      id: "fn",
      kind: "box",
      icon: "fn",
      x: FN_X,
      y: 40,
      w: 160,
      text: { t: "makeCoffee()" },
    },
    {
      id: "rt",
      kind: "box",
      icon: "clock",
      x: RT_X,
      y: 40,
      w: 124,
      text: { t: "runtime" },
    },
    // Calls are solid arrows; answers travel back on dotted pine wires.
    {
      id: "call",
      kind: "arrow",
      x: MAIN_X + 10,
      y: 98,
      dx: FN_X - MAIN_X - 20,
      dy: 0,
      text: { t: "呼叫" },
      opacity: 0,
    },
    {
      id: "sleep",
      kind: "arrow",
      x: FN_X + 10,
      y: 98,
      dx: RT_X - FN_X - 20,
      dy: 0,
      text: { t: "Bun.sleep(300)" },
      opacity: 0,
    },
    {
      id: "back",
      kind: "wire",
      x: FN_X - 10,
      y: 140,
      dx: -(FN_X - MAIN_X - 20),
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "wake",
      kind: "wire",
      x: RT_X - 10,
      y: 140,
      dx: -(RT_X - FN_X - 20),
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    // The Promise: a ticket handed back at once, filled in later.
    {
      id: "ticket",
      kind: "card",
      x: FN_X,
      y: 196,
      w: 124,
      rows: 1,
      tint: "pine",
      text: { tag: "Promise", r1: { text: "pending", tone: "active" } },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "timer",
      kind: "pill",
      x: RT_X,
      y: 196,
      w: 124,
      text: { t: "計時 300 毫秒" },
      tone: "active",
      opacity: 0,
    },
    {
      id: "main-note",
      kind: "label",
      x: MAIN_X,
      y: 258,
      size: 14,
      text: { t: "" },
      opacity: 0,
    },
    {
      id: "fn-note",
      kind: "label",
      x: FN_X,
      y: 258,
      size: 14,
      text: { t: "" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "主程式呼叫 `makeCoffee()`，函式開始執行。",
      changes: [
        { actor: "call", opacity: 1, tone: "active" },
        { actor: "fn", tone: "active", pulse: true },
      ],
    },
    {
      caption: "遇到 `await Bun.sleep(300)`：請 runtime 計時，函式在這裡暫停。",
      focus: ["fn", "rt"],
      changes: [
        { actor: "call", tone: "none" },
        { actor: "sleep", opacity: 1, tone: "active" },
        { actor: "rt", tone: "active", at: "with" },
        { actor: "timer", opacity: 1 },
        { actor: "fn", tone: "none", at: "with" },
        { actor: "fn-note", text: { t: "在 await 暫停" }, at: "with" },
        { actor: "fn-note", opacity: 1 },
      ],
    },
    {
      caption:
        "函式立刻回傳 Promise（pending）：主程式沒有被卡住，繼續做別的事。",
      focus: ["ticket", "main-note"],
      changes: [
        { actor: "sleep", tone: "none" },
        { actor: "back", opacity: 1, tone: "active", at: "with" },
        { actor: "ticket", opacity: 1, scale: 1 },
        { actor: "ticket", x: MAIN_X, arc: 24, dur: 900 },
        { actor: "back", tone: "none" },
        {
          actor: "main-note",
          text: { t: { text: "繼續做別的事", tone: "active" } },
          at: "with",
        },
        { actor: "main-note", opacity: 1 },
      ],
    },
    {
      caption: "主程式執行 `await ticket`：在這裡暫停，等 Promise 完成。",
      changes: [
        { actor: "main-note", text: { t: "await ticket：暫停" } },
        { actor: "main", pulse: true },
        { actor: "ticket", pulse: true, at: "with" },
      ],
    },
    {
      caption: "300 毫秒到了：runtime 讓函式從 `await` 的下一行繼續。",
      changes: [
        { actor: "timer", text: { t: "300 毫秒到了" }, tone: "ok" },
        { actor: "rt", tone: "none", at: "with" },
        { actor: "wake", opacity: 1, tone: "active" },
        { actor: "fn", tone: "active", pulse: true },
        {
          actor: "fn-note",
          text: { t: { text: "從下一行繼續", tone: "active" } },
          at: "with",
        },
        { actor: "wake", tone: "none" },
      ],
    },
    {
      caption: '函式 `return "熱拿鐵"`：Promise 變成 fulfilled。',
      changes: [
        { actor: "fn-note", text: { t: 'return "熱拿鐵"' } },
        { actor: "back", tone: "active", at: "with" },
        { actor: "fn", tone: "none", at: 500 },
        {
          actor: "ticket",
          text: { r1: { text: "fulfilled", tone: "ok" } },
          tone: "ok",
        },
        { actor: "ticket", pulse: true },
        { actor: "back", tone: "none", at: "with" },
      ],
    },
    {
      caption: "`await` 取出「熱拿鐵」，主程式繼續往下執行。",
      changes: [
        { actor: "ticket", text: { r1: { text: '"熱拿鐵"', tone: "ok" } } },
        {
          actor: "main-note",
          text: { t: { text: "繼續往下執行", tone: "ok" } },
          at: "with",
        },
        { actor: "main", tone: "active", pulse: true },
      ],
    },
  ],
};

export default scene;
