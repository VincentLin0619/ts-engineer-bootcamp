// CS 11, 「堆疊：一疊盤子」: push 紅盤, 藍盤, 綠盤 onto an empty stack, then
// pop twice. The last plate in is the first one out. Same plates and code as
// the lesson's example.

import type { StoryScene } from "../types.ts";

// The stack's column and the height of each slot, bottom first.
const STACK_X = 170;
const SLOT = [224, 176, 128] as const;
// Where a popped plate is set down, and where the "top" arrow starts.
const OUT = { x: 385, y: 224 } as const;
const TOP_ARROW_X = 282;

const scene: StoryScene = {
  id: "cs11-stack-push-pop",
  title: "一疊盤子：push 與 pop",
  alt: "一開始是空的堆疊。依序 push 紅盤、藍盤、綠盤，每個都疊在最上面，標著「頂端」的箭頭跟著往上移；接著 pop 兩次，先拿走綠盤、再拿走藍盤，最後只剩紅盤。",
  floor: 248,
  actors: [
    {
      id: "empty",
      kind: "label",
      x: STACK_X,
      y: SLOT[0],
      size: 15,
      text: { t: "空的堆疊" },
      opacity: 0,
    },
    {
      id: "red",
      kind: "cell",
      x: STACK_X,
      y: 40,
      w: 100,
      text: { v: "紅盤" },
      opacity: 0,
    },
    {
      id: "blue",
      kind: "cell",
      x: STACK_X,
      y: 40,
      w: 100,
      text: { v: "藍盤" },
      opacity: 0,
    },
    {
      id: "green",
      kind: "cell",
      x: STACK_X,
      y: 40,
      w: 100,
      text: { v: "綠盤" },
      opacity: 0,
    },
    {
      id: "top",
      kind: "arrow",
      x: TOP_ARROW_X,
      y: SLOT[0],
      dx: -50,
      dy: 0,
      text: { t: "頂端" },
      opacity: 0,
    },
    {
      id: "op",
      kind: "label",
      x: 340,
      y: 60,
      size: 15,
      mono: true,
    },
  ],
  beats: [
    {
      caption: "一開始是空的堆疊：盤子只能從最上面放、從最上面拿。",
      changes: [{ actor: "empty", opacity: 1 }],
    },
    {
      caption: "`push` 紅盤：放到最上面，只有一個時它就是頂端。",
      changes: [
        { actor: "op", text: { t: 'plates.push("紅盤")' }, typing: true },
        { actor: "empty", opacity: 0, at: "with" },
        { actor: "red", opacity: 1, tone: "active", dur: 200 },
        { actor: "red", y: SLOT[0], dur: 600 },
        { actor: "top", opacity: 1 },
      ],
    },
    {
      caption: "`push` 藍盤：疊在紅盤上面，藍盤變成頂端。",
      changes: [
        { actor: "op", text: { t: 'plates.push("藍盤")' }, typing: true },
        { actor: "red", tone: "none", at: "with" },
        { actor: "blue", opacity: 1, tone: "active", dur: 200 },
        { actor: "blue", y: SLOT[1], dur: 600 },
        { actor: "top", y: SLOT[1], dur: 400 },
      ],
    },
    {
      caption: "`push` 綠盤：最後放上去的綠盤在最上面。",
      changes: [
        { actor: "op", text: { t: 'plates.push("綠盤")' }, typing: true },
        { actor: "blue", tone: "none", at: "with" },
        { actor: "green", opacity: 1, tone: "active", dur: 200 },
        { actor: "green", y: SLOT[2], dur: 600 },
        { actor: "top", y: SLOT[2], dur: 400 },
      ],
    },
    {
      caption: "`pop` 拿走綠盤並回傳它：最後放進去的最先被拿走。",
      changes: [
        { actor: "op", text: { t: "plates.pop()" }, typing: true },
        { actor: "green", x: OUT.x, y: OUT.y, arc: 30, dur: 900 },
        { actor: "green", tone: "dim" },
        { actor: "top", y: SLOT[1], dur: 400, at: "with" },
      ],
    },
    {
      caption: "再 `pop` 一次拿走藍盤，堆疊裡只剩紅盤。",
      changes: [
        { actor: "green", opacity: 0 },
        { actor: "op", pulse: true, at: "with" },
        { actor: "blue", x: OUT.x, y: OUT.y, arc: 30, dur: 900 },
        { actor: "blue", tone: "dim" },
        { actor: "top", y: SLOT[0], dur: 400, at: "with" },
      ],
    },
  ],
};

export default scene;
