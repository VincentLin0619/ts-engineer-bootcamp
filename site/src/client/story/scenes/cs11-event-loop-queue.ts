// CS 11, 「佇列在哪裡」: why `setTimeout(…, 0)` prints last. The function is
// put in a queue; the current program prints 1 and 2 and finishes, the call
// stack empties, then the front of the queue runs and prints 3. With the
// queue empty, it waits for new work. Output is the lesson's example.

import type { StoryScene } from "../types.ts";

const STACK = { x: 130, y: 70 } as const;
// Slots of the queue; the front is on the left.
const QUEUE_X = [110, 166, 222] as const;
const QUEUE_Y = 184;
const ASK = { x: 375, y: 184 } as const;
const WAIT_Y = 262;

const scene: StoryScene = {
  id: "cs11-event-loop-queue",
  title: "setTimeout 先去排隊",
  alt: "左上是 call stack，正在執行目前的程式；右上是終端機；左下是佇列。程式印出 1，遇到 setTimeout 時把函式放進佇列排隊，接著印出 2。程式跑完、call stack 清空後，才看佇列裡有沒有工作：有，就拿出最前面的函式執行，印出 3；做完再看一次，佇列空了，就等新的工作進來。",
  floor: null,
  actors: [
    {
      id: "stack-label",
      kind: "label",
      x: STACK.x,
      y: 26,
      size: 14,
      text: { t: "call stack" },
    },
    {
      id: "main",
      kind: "cell",
      x: STACK.x,
      y: STACK.y,
      w: 120,
      text: { v: "目前的程式" },
    },
    { id: "term", kind: "terminal", x: 310, y: 72, w: 170, rows: 3 },
    {
      id: "queue-label",
      kind: "label",
      x: QUEUE_X[1],
      y: 142,
      size: 14,
      text: { t: "佇列" },
    },
    ...QUEUE_X.map(
      (x, index) =>
        ({
          id: `slot-${index + 1}`,
          kind: "cell",
          x,
          y: QUEUE_Y,
          w: 52,
          tone: "dim",
        }) as const,
    ),
    {
      id: "func",
      kind: "cell",
      x: STACK.x,
      y: STACK.y,
      w: 52,
      tint: "gold",
      text: { v: "函式" },
      opacity: 0,
    },
    {
      id: "ask",
      kind: "box",
      icon: "branch",
      x: ASK.x,
      y: ASK.y,
      w: 180,
      text: { t: "佇列裡有工作嗎？" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "yes",
      kind: "arrow",
      x: ASK.x - 92,
      y: ASK.y,
      dx: -31,
      dy: 0,
      text: { t: "有" },
      opacity: 0,
    },
    {
      id: "no",
      kind: "arrow",
      x: ASK.x,
      y: ASK.y + 26,
      dx: 0,
      dy: 26,
      text: { t: "沒有" },
      opacity: 0,
    },
    {
      id: "wait",
      kind: "box",
      icon: "clock",
      x: ASK.x,
      y: WAIT_Y,
      w: 180,
      text: { t: "等新的工作進來" },
      opacity: 0,
      scale: 0.9,
    },
  ],
  beats: [
    {
      caption: "執行目前的程式：先印出 `1：點餐`。",
      changes: [
        { actor: "main", tone: "active" },
        { actor: "term", text: { l1: "1：點餐" }, typing: true },
      ],
    },
    {
      caption: "遇到 `setTimeout`：函式不馬上執行，先放進佇列排隊。",
      changes: [
        { actor: "func", opacity: 1, dur: 200 },
        { actor: "func", x: QUEUE_X[0], y: QUEUE_Y, arc: 20, dur: 800 },
      ],
    },
    {
      caption: "繼續執行目前的程式，印出 `2：先去旁邊等`。",
      changes: [
        { actor: "main", pulse: true },
        { actor: "term", text: { l2: "2：先去旁邊等" }, typing: true },
      ],
    },
    {
      caption: "程式跑完，call stack 清空了。",
      changes: [{ actor: "main", opacity: 0, tone: "none", dur: 400 }],
    },
    {
      caption: "這時才看佇列：裡面有工作嗎？",
      changes: [{ actor: "ask", opacity: 1, scale: 1, tone: "active" }],
    },
    {
      caption: "有：拿出最前面的函式執行，印出 `3：飲料好了`。",
      focus: ["func", "term"],
      changes: [
        { actor: "yes", opacity: 1 },
        { actor: "ask", tone: "none", at: "with" },
        { actor: "func", x: STACK.x, y: STACK.y, arc: 20, dur: 800 },
        { actor: "func", tone: "active" },
        { actor: "term", text: { l3: "3：飲料好了" }, typing: true },
      ],
    },
    {
      caption: "做完再看一次：佇列空了，沒有工作，就等新的工作進來。",
      focus: ["ask", "wait"],
      changes: [
        { actor: "func", opacity: 0 },
        { actor: "yes", tone: "dim", at: "with" },
        { actor: "ask", tone: "active", pulse: true },
        { actor: "no", opacity: 1 },
        { actor: "wait", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
