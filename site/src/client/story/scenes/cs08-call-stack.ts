// CS 08, 「遞迴與 call stack」: the call stack while `countDolls(大)` runs.
// It grows one plate per doll opened, `countDolls(小)` hits the base case
// and returns 1, then the stack shrinks as each layer builds its answer
// and hands it down: 1 + 1 = 2, then 1 + 2 = 3. The five steps follow the
// diagram's 「步驟 1」 to 「步驟 5」.

import type { StoryScene } from "../types.ts";

// The call stack, bottom to top: one plate (card) per call.
const LEVEL = { big: 234, middle: 162, small: 90 } as const;
const FRAME_X = 170;
const DOLL_X = 350;
const RETURN_X = 298;

const scene: StoryScene = {
  id: "cs08-call-stack",
  title: "call stack 長高又縮回來",
  alt: "左邊是 call stack，右邊是每一層的娃娃。countDolls(大)、countDolls(中)、countDolls(小) 一層一層疊上去；小娃娃打不開，回傳 1；最上面的盤子拿走，中的那一層回傳 1 + 1 = 2；再拿走一層，大的那一層回傳 1 + 2 = 3。",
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
      id: "step",
      kind: "pill",
      x: DOLL_X,
      y: 30,
      w: 72,
      tint: "muted",
      text: { t: "步驟 1" },
      opacity: 0,
    },
    {
      id: "big",
      kind: "card",
      x: FRAME_X,
      y: LEVEL.big,
      w: 180,
      rows: 1,
      text: { tag: "countDolls(大)", r1: "打開大娃娃" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "middle",
      kind: "card",
      x: FRAME_X,
      y: LEVEL.middle,
      w: 180,
      rows: 1,
      text: { tag: "countDolls(中)", r1: "打開中娃娃" },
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
      opacity: 0,
      scale: 0.6,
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
      caption: "步驟 1：呼叫 `countDolls(大)`，疊上第一個盤子，打開大娃娃。",
      changes: [
        { actor: "step", opacity: 1 },
        { actor: "big", opacity: 1, scale: 1, tone: "active", at: "with" },
        { actor: "doll-big", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "步驟 2：裡面有中娃娃，呼叫 `countDolls(中)` 疊上去，大的等待中。",
      changes: [
        { actor: "step", text: { t: "步驟 2" } },
        { actor: "big", tone: "dim", text: { r1: "等待中" }, at: "with" },
        { actor: "middle", opacity: 1, scale: 1, tone: "active" },
        { actor: "doll-middle", opacity: 1, dur: 200, at: "with" },
        { actor: "doll-middle", y: LEVEL.middle, scale: 1 },
      ],
    },
    {
      caption: "步驟 3：再疊上 `countDolls(小)`；小娃娃打不開，直接回傳 1。",
      changes: [
        { actor: "step", text: { t: "步驟 3" } },
        { actor: "middle", tone: "dim", text: { r1: "等待中" }, at: "with" },
        { actor: "small", opacity: 1, scale: 1, tone: "active" },
        { actor: "doll-small", opacity: 1, dur: 200, at: "with" },
        { actor: "doll-small", y: LEVEL.small, scale: 1 },
        {
          actor: "small",
          text: { r1: { text: "回傳 1", tone: "ok" } },
          typing: true,
        },
        { actor: "answer", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "步驟 4：最上面的盤子拿走，中娃娃拿到 1，回傳 1 + 1 = 2。",
      changes: [
        { actor: "step", text: { t: "步驟 4" } },
        {
          actor: "small",
          opacity: 0,
          y: LEVEL.small - 20,
          dur: 400,
          at: "with",
        },
        { actor: "doll-small", opacity: 0, at: "with" },
        { actor: "answer", y: LEVEL.middle },
        { actor: "middle", tone: "active" },
        {
          actor: "middle",
          text: { r1: { text: "回傳 1 + 1 = 2", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "步驟 5：再拿走一層，大娃娃拿到 2，回傳 1 + 2 = 3。",
      changes: [
        { actor: "step", text: { t: "步驟 5" } },
        { actor: "answer", text: { t: "2" }, at: "with" },
        {
          actor: "middle",
          opacity: 0,
          y: LEVEL.middle - 20,
          dur: 400,
          at: 300,
        },
        { actor: "doll-middle", opacity: 0, at: "with" },
        { actor: "answer", y: LEVEL.big },
        { actor: "big", tone: "active" },
        {
          actor: "big",
          text: { r1: { text: "回傳 1 + 2 = 3", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption:
        "大的那層也 `return`，盤子全部拿走，答案是 3。娃娃有 3 個，最高就疊 3 層。",
      changes: [
        { actor: "answer", text: { t: "3" } },
        { actor: "big", opacity: 0, y: LEVEL.big - 20, dur: 400, at: 300 },
        { actor: "doll-big", opacity: 0, at: "with" },
        { actor: "answer", x: FRAME_X, scale: 1.2 },
      ],
    },
  ],
};

export default scene;
