// CS 11, 「佇列：手搖飲店門口排隊」: a queue that never shifts. `head` says
// where the front of the line is; dequeue reads items[head] and adds one to
// head, enqueue appends at the end. Names are the lesson's example.

import type { StoryScene } from "../types.ts";

// Centre x of each slot of `items`.
const SLOT = [144, 208, 272, 336] as const;
const ROW_Y = 150;
const HEAD_Y = 84;
// Where a dequeued value is shown, under the slot it came from.
const OUT_Y = 236;

const scene: StoryScene = {
  id: "cs11-queue-head",
  title: "人不動，head 動",
  alt: "陣列 items 裡排著小美、阿明、小華，箭頭 head 指著第 0 格。dequeue 回傳小美，items 不動，head 變成 1；enqueue 阿傑排到第 3 格，head 還是 1；再 dequeue 回傳阿明，head 變成 2。",
  floor: null,
  actors: [
    {
      id: "items",
      kind: "label",
      x: 104,
      y: ROW_Y,
      size: 15,
      mono: true,
      anchor: "end",
      text: { t: "items" },
    },
    {
      id: "mei",
      kind: "cell",
      x: SLOT[0],
      y: ROW_Y,
      w: 56,
      text: { v: "小美", i: "0" },
      opacity: 0,
    },
    {
      id: "ming",
      kind: "cell",
      x: SLOT[1],
      y: ROW_Y,
      w: 56,
      text: { v: "阿明", i: "1" },
      opacity: 0,
    },
    {
      id: "hua",
      kind: "cell",
      x: SLOT[2],
      y: ROW_Y,
      w: 56,
      text: { v: "小華", i: "2" },
      opacity: 0,
    },
    {
      id: "jie",
      kind: "cell",
      x: 420,
      y: ROW_Y,
      w: 56,
      text: { v: "阿傑", i: "3" },
      opacity: 0,
    },
    {
      id: "head",
      kind: "arrow",
      x: SLOT[0],
      y: HEAD_Y,
      dx: 0,
      dy: 38,
      tone: "active",
      text: { t: "head = 0" },
      opacity: 0,
    },
    {
      id: "out-mei",
      kind: "pill",
      x: SLOT[0],
      y: ROW_Y,
      w: 84,
      tint: "pine",
      text: { t: "回傳 小美" },
      opacity: 0,
    },
    {
      id: "out-ming",
      kind: "pill",
      x: SLOT[1],
      y: ROW_Y,
      w: 84,
      tint: "pine",
      text: { t: "回傳 阿明" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "排隊的人存在陣列 `items` 裡：小美、阿明、小華。",
      changes: [
        { actor: "mei", opacity: 1 },
        { actor: "ming", opacity: 1, at: 300 },
        { actor: "hua", opacity: 1, at: 600 },
      ],
    },
    {
      caption: "多記一個數字 `head = 0`：隊伍最前面在第 0 格。",
      changes: [
        { actor: "head", opacity: 1 },
        { actor: "mei", pulse: true },
      ],
    },
    {
      caption: "dequeue：讀出 `items[head]`，回傳小美。",
      changes: [
        { actor: "out-mei", opacity: 1, dur: 200 },
        { actor: "out-mei", y: OUT_Y, dur: 600 },
        { actor: "mei", tone: "dim" },
      ],
    },
    {
      caption: "再把 `head` 加一變成 1：items 不動，誰都不用挪。",
      changes: [
        { actor: "head", x: SLOT[1], text: { t: "head = 1" }, dur: 600 },
        { actor: "ming", pulse: true },
      ],
    },
    {
      caption: "enqueue 阿傑：排到最後面，`head` 還是 1。",
      focus: ["jie"],
      changes: [
        { actor: "out-mei", opacity: 0 },
        { actor: "jie", opacity: 1, dur: 200 },
        { actor: "jie", x: SLOT[3], dur: 700 },
      ],
    },
    {
      caption: "再 dequeue：回傳阿明，`head` 變成 2，items 還是不動。",
      changes: [
        { actor: "out-ming", opacity: 1, dur: 200 },
        { actor: "out-ming", y: OUT_Y, dur: 600 },
        { actor: "ming", tone: "dim" },
        { actor: "head", x: SLOT[2], text: { t: "head = 2" }, dur: 600 },
      ],
    },
  ],
};

export default scene;
