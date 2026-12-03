// CS 08, 「遞迴的兩個必要條件」: the steps every recursive function takes,
// shown on one layer of `countDolls`. `countDolls(中)` gets a problem,
// checks whether it is the smallest, makes it one size smaller and calls
// itself, waits while `countDolls(小)` hits the base case and returns 1,
// builds 1 + 1 = 2 and hands it back to its caller, `countDolls(大)`.

import type { StoryScene } from "../types.ts";

// The call stack, bottom to top: one plate (card) per call.
const LEVEL = { big: 234, middle: 162, small: 90 } as const;
const FRAME_X = 170;
const DOLL_X = 350;
const RETURN_X = 298;

const scene: StoryScene = {
  id: "cs08-recursion-steps",
  title: "遞迴的每一步",
  alt: "左邊是 call stack，右邊是每一層的娃娃。countDolls(大) 正在等待；countDolls(中) 收到中娃娃，它不是最小的，拿出小娃娃，呼叫 countDolls(小) 疊上去；小娃娃打不開，直接回傳 1；中的那一層拿到 1，組出 1 + 1 = 2，交回給 countDolls(大)。",
  actors: [
    {
      id: "stack",
      kind: "label",
      x: FRAME_X,
      y: 30,
      size: 14,
      text: { t: "call stack" },
    },
    {
      id: "big",
      kind: "card",
      x: FRAME_X,
      y: LEVEL.big,
      w: 180,
      rows: 1,
      tone: "dim",
      text: { tag: "countDolls(大)", r1: "等待中" },
    },
    {
      id: "middle",
      kind: "card",
      x: FRAME_X,
      y: LEVEL.middle,
      w: 180,
      rows: 1,
      text: { tag: "countDolls(中)" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "small",
      kind: "card",
      x: FRAME_X,
      y: LEVEL.small,
      w: 180,
      rows: 1,
      text: { tag: "countDolls(小)" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "doll-big",
      kind: "node",
      x: DOLL_X,
      y: LEVEL.big,
      r: 28,
      tint: "rose",
      text: { t: "大" },
    },
    // The smaller dolls start inside the bigger one and come out of it.
    {
      id: "doll-middle",
      kind: "node",
      x: DOLL_X,
      y: LEVEL.big,
      r: 23,
      tint: "rose",
      text: { t: "中" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "doll-small",
      kind: "node",
      x: DOLL_X,
      y: LEVEL.middle,
      r: 18,
      tint: "rose",
      text: { t: "小" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "answer",
      kind: "pill",
      x: RETURN_X,
      y: LEVEL.small,
      w: 40,
      tint: "pine",
      text: { t: "1" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "`countDolls(大)` 呼叫 `countDolls(中)`：這一層收到一個問題，中娃娃。",
      changes: [
        { actor: "middle", opacity: 1, scale: 1, tone: "active" },
        { actor: "doll-middle", opacity: 1, dur: 200 },
        { actor: "doll-middle", y: LEVEL.middle, scale: 1 },
      ],
    },
    {
      caption: "先檢查：中娃娃是最小的嗎？不是，就把問題變小一號，拿出小娃娃。",
      changes: [
        {
          actor: "middle",
          text: { r1: "最小的嗎？不是" },
          typing: true,
        },
        { actor: "doll-small", opacity: 1, dur: 200 },
        { actor: "doll-small", y: LEVEL.small, scale: 1 },
      ],
    },
    {
      caption: "呼叫自己：疊上 `countDolls(小)`，這一層停下來，等它回傳答案。",
      changes: [
        { actor: "small", opacity: 1, scale: 1, tone: "active" },
        { actor: "middle", tone: "dim", text: { r1: "等待中" }, at: "with" },
        { actor: "small", text: { r1: "最小的嗎？" }, typing: true },
      ],
    },
    {
      caption: "小娃娃打不開，是最小的問題：基底情況，直接回傳答案 1。",
      changes: [
        {
          actor: "small",
          text: { r1: { text: "是：回傳 1", tone: "ok" } },
          typing: true,
        },
        { actor: "answer", opacity: 1 },
      ],
    },
    {
      caption: "`countDolls(中)` 拿到 1，用它組出這一層的答案：1 + 1 = 2。",
      changes: [
        { actor: "small", opacity: 0, y: LEVEL.small - 20, dur: 400 },
        { actor: "doll-small", opacity: 0, at: "with" },
        { actor: "answer", y: LEVEL.middle },
        { actor: "middle", tone: "active" },
        {
          actor: "middle",
          text: { r1: { text: "1 + 1 = 2", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "交回去：把 2 回傳給呼叫我的人，也就是 `countDolls(大)`。",
      changes: [
        { actor: "answer", text: { t: "2" } },
        { actor: "middle", opacity: 0, y: LEVEL.middle - 20, dur: 400 },
        { actor: "doll-middle", opacity: 0, at: "with" },
        { actor: "answer", y: LEVEL.big },
        { actor: "big", tone: "active" },
        { actor: "big", text: { r1: { text: "拿到 2", tone: "ok" } } },
      ],
    },
  ],
};

export default scene;
