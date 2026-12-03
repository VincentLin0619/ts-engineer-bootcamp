// Day 03, 「9. Call stack：函式呼叫函式」: the diagram's five snapshots as
// one stack of plates changing over time. The numbered dots at the top are
// the steps 1 → 5; each call puts a plate on top, each return lifts the top
// one off. Only the top plate is running; the ones under it are waiting.
// The code player day03-call-stack walks the same calls line by line.

import type { StoryScene } from "../types.ts";

// Where each plate rests, bottom to top: they sit on the dotted floor.
const LEVEL = [246, 196, 146] as const;
// How far above its place a plate appears from, and is lifted to on return.
const LIFT = 30;
// The numbered step dots along the top.
const STEP_X = [100, 170, 240, 310, 380] as const;
const STEP_Y = 32;

const scene: StoryScene = {
  id: "day03-call-stack-plates",
  title: "Call stack：一疊盤子",
  alt: "上面一排是步驟 1 到 5，下面是一疊盤子代表 call stack。主程式先在最下面；呼叫 formatPrice 時疊上一個盤子，主程式等待；formatPrice 呼叫 addTax 時再疊一個。addTax 回傳時從最上面拿走，formatPrice 繼續；formatPrice 回傳時也拿走，回到主程式。",
  actors: [
    ...STEP_X.map((x, index) => ({
      id: `step-${index + 1}`,
      kind: "node" as const,
      x,
      y: STEP_Y,
      r: 16,
      tint: "muted" as const,
      text: { t: String(index + 1) },
      opacity: 0,
    })),
    ...STEP_X.slice(1).map((x, index) => ({
      id: `next-${index + 2}`,
      kind: "arrow" as const,
      x: x - 52,
      y: STEP_Y,
      dx: 34,
      dy: 0,
      opacity: 0,
    })),
    {
      id: "step-title",
      kind: "label",
      x: 240,
      y: 78,
      size: 15,
      text: { t: "主程式開始" },
      opacity: 0,
    },
    {
      id: "main",
      kind: "box",
      icon: "file",
      tint: "pine",
      x: 240,
      y: LEVEL[0],
      w: 224,
      text: { t: "主程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "format",
      kind: "box",
      icon: "fn",
      tint: "pine",
      x: 240,
      y: LEVEL[1] - LIFT,
      w: 224,
      text: { t: "formatPrice" },
      opacity: 0,
    },
    {
      id: "tax",
      kind: "box",
      icon: "fn",
      tint: "pine",
      x: 240,
      y: LEVEL[2] - LIFT,
      w: 224,
      text: { t: "addTax" },
      opacity: 0,
    },
    {
      id: "stack-name",
      kind: "label",
      x: 240,
      y: 289,
      size: 13,
      text: { t: "call stack" },
    },
  ],
  beats: [
    {
      caption: "步驟 1：主程式開始，call stack 裡只有主程式。",
      changes: [
        { actor: "step-1", opacity: 1, tone: "active" },
        { actor: "step-title", opacity: 1, at: "with" },
        { actor: "main", opacity: 1, scale: 1 },
        { actor: "main", tone: "active" },
      ],
    },
    {
      caption: "呼叫 `formatPrice`：把它疊到最上面，主程式停下來等待。",
      changes: [
        { actor: "step-1", tone: "none" },
        { actor: "next-2", opacity: 1, at: "with" },
        { actor: "step-2", opacity: 1, tone: "active" },
        { actor: "step-title", text: { t: "呼叫 formatPrice" }, at: "with" },
        { actor: "format", opacity: 1, dur: 200 },
        { actor: "format", y: LEVEL[1], tone: "active" },
        {
          actor: "main",
          text: { t: "主程式（等待中）" },
          tone: "dim",
          at: "with",
        },
      ],
    },
    {
      caption: "`formatPrice` 再呼叫 `addTax`：疊到最上面，只有它正在執行。",
      changes: [
        { actor: "step-2", tone: "none" },
        { actor: "next-3", opacity: 1, at: "with" },
        { actor: "step-3", opacity: 1, tone: "active" },
        { actor: "step-title", text: { t: "呼叫 addTax" }, at: "with" },
        { actor: "tax", opacity: 1, dur: 200 },
        { actor: "tax", y: LEVEL[2], tone: "active" },
        {
          actor: "format",
          text: { t: "formatPrice（等待中）" },
          tone: "dim",
          at: "with",
        },
      ],
    },
    {
      caption:
        "`addTax` 回傳：從最上面拿走，`formatPrice` 從停下來的地方繼續。",
      changes: [
        { actor: "step-3", tone: "none" },
        { actor: "next-4", opacity: 1, at: "with" },
        { actor: "step-4", opacity: 1, tone: "active" },
        { actor: "step-title", text: { t: "addTax 回傳" }, at: "with" },
        { actor: "tax", y: LEVEL[2] - LIFT, opacity: 0 },
        {
          actor: "format",
          text: { t: "formatPrice" },
          tone: "active",
        },
        { actor: "format", pulse: true },
      ],
    },
    {
      caption: "`formatPrice` 也回傳，回到主程式：最後被呼叫的最先結束。",
      changes: [
        { actor: "step-4", tone: "none" },
        { actor: "next-5", opacity: 1, at: "with" },
        { actor: "step-5", opacity: 1, tone: "active" },
        { actor: "step-title", text: { t: "formatPrice 回傳" }, at: "with" },
        { actor: "format", y: LEVEL[1] - LIFT, opacity: 0 },
        { actor: "main", text: { t: "主程式" }, tone: "active" },
        { actor: "main", pulse: true },
      ],
    },
  ],
};

export default scene;
