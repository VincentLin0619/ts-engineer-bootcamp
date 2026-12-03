// Day 11, 「event loop：一次只做一件事」: the loop between the call stack, the
// runtime and the task queue. At `await` the waiting goes to the runtime;
// when it is done, the code after `await` joins the queue; once the call
// stack is empty, the event loop takes the next task. Uses `makeCoffee()`
// and `Bun.sleep(300)` from the section before.

import type { StoryScene } from "../types.ts";

const STACK = { x: 150, y: 60 } as const;
const RT = { x: 346, y: 60 } as const;
const WAITING = { x: RT.x, y: 112 } as const;
const FRONT = { x: 180, y: 230 } as const;

const scene: StoryScene = {
  id: "day11-event-loop-cycle",
  title: "call stack、runtime 與工作佇列",
  alt: "左上是 call stack，右上是 runtime，下面是工作佇列。call stack 正在執行 makeCoffee()；遇到 await，等待（Bun.sleep(300)）交給 runtime，call stack 繼續執行主程式；做完之後，runtime 把 await 之後的程式排進佇列；call stack 空了，event loop 從佇列取出它來執行，然後一直重複。",
  floor: null,
  actors: [
    {
      id: "stack",
      kind: "cell",
      x: STACK.x,
      y: STACK.y,
      w: 132,
      text: { v: "makeCoffee()", i: "call stack" },
    },
    {
      id: "rt",
      kind: "box",
      icon: "clock",
      x: RT.x,
      y: RT.y,
      w: 124,
      text: { t: "runtime" },
      opacity: 0,
    },
    {
      id: "to-runtime",
      kind: "arrow",
      x: STACK.x + 72,
      y: STACK.y,
      dx: 56,
      dy: 0,
      text: { t: "await" },
      opacity: 0,
    },
    {
      id: "waiting",
      kind: "pill",
      x: STACK.x,
      y: STACK.y,
      w: 124,
      text: { t: "Bun.sleep(300)" },
      opacity: 0,
    },
    {
      id: "q-front",
      kind: "cell",
      x: FRONT.x,
      y: FRONT.y,
      w: 100,
      opacity: 0,
    },
    {
      id: "q-back",
      kind: "cell",
      x: FRONT.x + 102,
      y: FRONT.y,
      w: 100,
      opacity: 0,
    },
    {
      id: "q-label",
      kind: "label",
      x: FRONT.x + 51,
      y: 276,
      size: 14,
      text: { t: "工作佇列" },
      opacity: 0,
    },
    {
      id: "to-queue",
      kind: "arrow",
      x: RT.x - 10,
      y: 130,
      dx: -40,
      dy: 72,
      text: { t: "做完了" },
      opacity: 0,
    },
    {
      id: "to-stack",
      kind: "arrow",
      x: STACK.x,
      y: 204,
      dx: 0,
      dy: -90,
      text: { t: "event loop" },
      opacity: 0,
    },
    {
      id: "next",
      kind: "pill",
      x: WAITING.x,
      y: WAITING.y,
      w: 96,
      text: { t: "await 之後" },
      tint: "pine",
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "JavaScript 只有一個 call stack，同一時間只能執行一件工作。",
      changes: [{ actor: "stack", tone: "active", pulse: true }],
    },
    {
      caption: "遇到 `await`：把等待交給 runtime 在背景處理，程式不會卡住。",
      changes: [
        { actor: "to-runtime", opacity: 1, tone: "active" },
        { actor: "rt", opacity: 1, at: "with" },
        { actor: "waiting", opacity: 1, dur: 200 },
        { actor: "waiting", x: WAITING.x, y: WAITING.y, arc: 24, dur: 900 },
        { actor: "rt", tone: "active" },
        { actor: "to-runtime", tone: "none", at: "with" },
        { actor: "stack", text: { v: "主程式" }, at: "with" },
      ],
    },
    {
      caption: "做完了：runtime 把 `await` 之後的程式排進工作佇列。",
      changes: [
        { actor: "q-front", opacity: 1 },
        { actor: "q-back", opacity: 1, at: "with" },
        { actor: "q-label", opacity: 1, at: "with" },
        { actor: "waiting", opacity: 0 },
        { actor: "rt", tone: "none", at: "with" },
        { actor: "next", opacity: 1, at: "with" },
        { actor: "to-queue", opacity: 1, tone: "active" },
        { actor: "next", x: FRONT.x, y: FRONT.y, dur: 900 },
        { actor: "to-queue", tone: "none" },
      ],
    },
    {
      caption: "排隊的工作要等 call stack 空了才輪得到。",
      // The main program is still running, so the task waits in the queue.
      changes: [
        { actor: "stack", pulse: true },
        { actor: "next", pulse: true },
      ],
    },
    {
      caption: "call stack 空了：event loop 取出下一件工作來執行。",
      changes: [
        { actor: "stack", text: { v: "" }, tone: "none" },
        { actor: "to-stack", opacity: 1, tone: "active" },
        { actor: "next", x: STACK.x, y: STACK.y, dur: 800 },
        { actor: "next", opacity: 0, dur: 200 },
        {
          actor: "stack",
          text: { v: "await 之後" },
          tone: "active",
          at: "with",
        },
        { actor: "to-stack", tone: "none" },
      ],
    },
    {
      caption: "event loop 不斷重複：call stack 空了，就從佇列取出下一件。",
      changes: [
        { actor: "to-runtime", tone: "active" },
        { actor: "to-queue", tone: "active", at: 400 },
        { actor: "to-stack", tone: "active", at: 800 },
        { actor: "to-stack", pulse: true },
      ],
    },
  ],
};

export default scene;
