// CS 01, 「十進位換成二進位」: the divide-by-2 loop on the lesson's example 13.
// Ask "is the number 0?"; while it is not, divide by 2, drop the remainder at
// the bottom of the stack and let the quotient be the new number. Once it is
// 0, read the remainders from the bottom up: 1101.

import type { StoryScene } from "../types.ts";

// Where the remainders pile up, top to bottom.
const STACK_X = 348;
const STACK_Y = [150, 198, 246, 294] as const;
// Where a remainder starts: the end of the division line on the card.
const FROM = { x: 372, y: 96 } as const;
// The answer row, left to right.
const ANSWER_Y = 252;
const ANSWER_X = [88, 132, 176, 220] as const;

const scene: StoryScene = {
  id: "cs01-to-binary",
  title: "除以 2，記下餘數",
  alt: "左邊是數字 13，箭頭到「是 0 嗎？」。還不是就除以 2：13 ÷ 2 = 6 餘 1、6 ÷ 2 = 3 餘 0、3 ÷ 2 = 1 餘 1、1 ÷ 2 = 0 餘 1，每次把餘數疊在右邊那一疊的最下面，商變成新的數字。數字變成 0 時停下來，把餘數由下往上讀，得到 1101。",
  height: 330,
  floor: null,
  actors: [
    {
      id: "num-label",
      kind: "label",
      x: 50,
      y: 40,
      size: 14,
      text: { t: "拿到一個數字" },
    },
    { id: "num", kind: "cell", x: 50, y: 84, w: 52, text: { v: "13" } },
    {
      id: "a-start",
      kind: "arrow",
      x: 80,
      y: 84,
      dx: 32,
      dy: 0,
      text: { t: "開始" },
      opacity: 0,
    },
    {
      id: "q",
      kind: "node",
      x: 154,
      y: 84,
      r: 40,
      text: { t: "是 0 嗎？" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-no",
      kind: "arrow",
      x: 198,
      y: 72,
      dx: 42,
      dy: 0,
      text: { t: "還不是" },
      opacity: 0,
    },
    {
      id: "divide",
      kind: "card",
      x: 322,
      y: 84,
      w: 156,
      rows: 1,
      tint: "iris",
      text: { tag: "除以 2" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-back",
      kind: "arrow",
      x: 240,
      y: 98,
      dx: -42,
      dy: 0,
      opacity: 0,
    },
    {
      id: "back-label",
      kind: "label",
      x: 222,
      y: 132,
      size: 13,
      text: { t: "商變成新的數字" },
      opacity: 0,
    },
    ...STACK_Y.map((_, index): StoryScene["actors"][number] => ({
      id: `rem${index + 1}`,
      kind: "cell",
      x: FROM.x,
      y: FROM.y,
      w: 40,
      tint: "gold",
      text: { v: ["1", "0", "1", "1"][index] ?? "" },
      opacity: 0,
      scale: 0.5,
    })),
    {
      id: "a-yes",
      kind: "arrow",
      x: 154,
      y: 134,
      dx: 0,
      dy: 82,
      text: { t: "是 0 了" },
      opacity: 0,
    },
    {
      id: "up",
      kind: "arrow",
      x: 310,
      y: 312,
      dx: 0,
      dy: -172,
      text: { t: "由下往上" },
      opacity: 0,
    },
    // The answer cells start on top of the remainders they copy: the first
    // digit of the answer is the bottom remainder.
    ...ANSWER_X.map((_, index): StoryScene["actors"][number] => ({
      id: `ans${index + 1}`,
      kind: "cell",
      x: STACK_X,
      y: STACK_Y[3 - index] ?? 0,
      w: 40,
      tint: "gold",
      text: { v: ["1", "1", "0", "1"][index] ?? "" },
      opacity: 0,
    })),
    {
      id: "answer-label",
      kind: "label",
      x: 154,
      y: 300,
      size: 14,
      text: { t: "讀出答案" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "拿到一個數字，例如 13。先問：數字是 0 嗎？",
      changes: [
        { actor: "a-start", opacity: 1 },
        { actor: "q", opacity: 1, scale: 1 },
        { actor: "q", tone: "active" },
      ],
    },
    {
      caption: "還不是：除以 2，`13 ÷ 2 = 6 餘 1`，餘數寫在最下面。",
      changes: [
        { actor: "a-no", opacity: 1 },
        { actor: "q", tone: "none", at: "with" },
        { actor: "divide", opacity: 1, scale: 1 },
        { actor: "divide", text: { r1: "13 ÷ 2 = 6 餘 1" }, typing: true },
        { actor: "rem1", opacity: 1, dur: 200 },
        { actor: "rem1", x: STACK_X, y: STACK_Y[0], scale: 1, dur: 600 },
      ],
    },
    {
      caption: "商 6 變成新的數字，再問一次：數字是 0 嗎？",
      changes: [
        { actor: "a-back", opacity: 1 },
        { actor: "back-label", opacity: 1, at: "with" },
        { actor: "num", text: { v: { text: "6", tone: "active" } } },
        { actor: "num", pulse: true },
        { actor: "q", pulse: true },
      ],
    },
    {
      caption: "還不是 0，再除以 2：`6 ÷ 2 = 3 餘 0`，寫在最下面。",
      changes: [
        { actor: "a-no", pulse: true },
        {
          actor: "divide",
          text: { r1: "6 ÷ 2 = 3 餘 0" },
          typing: true,
          at: "with",
        },
        { actor: "rem2", opacity: 1, dur: 200 },
        { actor: "rem2", x: STACK_X, y: STACK_Y[1], scale: 1, dur: 600 },
      ],
    },
    {
      caption: "重複同一件事：`3 ÷ 2 = 1 餘 1`，再 `1 ÷ 2 = 0 餘 1`。",
      focus: ["divide", "rem3", "rem4"],
      changes: [
        { actor: "num", text: { v: { text: "3", tone: "active" } } },
        {
          actor: "divide",
          text: { r1: "3 ÷ 2 = 1 餘 1" },
          typing: true,
          at: "with",
        },
        { actor: "rem3", opacity: 1, dur: 200 },
        { actor: "rem3", x: STACK_X, y: STACK_Y[2], scale: 1, dur: 600 },
        { actor: "num", text: { v: { text: "1", tone: "active" } } },
        {
          actor: "divide",
          text: { r1: "1 ÷ 2 = 0 餘 1" },
          typing: true,
          at: "with",
        },
        { actor: "rem4", opacity: 1, dur: 200 },
        { actor: "rem4", x: STACK_X, y: STACK_Y[3], scale: 1, dur: 600 },
        { actor: "num", text: { v: { text: "0", tone: "active" } } },
      ],
    },
    {
      caption: "數字變成 0 了，條件成立，就停下來，不再除以 2。",
      focus: ["num", "q", "a-yes"],
      changes: [
        { actor: "q", tone: "ok", pulse: true },
        { actor: "a-yes", opacity: 1 },
        { actor: "a-no", tone: "dim", at: "with" },
        { actor: "a-back", tone: "dim", at: "with" },
        { actor: "divide", tone: "dim", at: "with" },
      ],
    },
    {
      caption: "讀出答案：餘數由下往上讀，13 就是 `1101`。",
      changes: [
        { actor: "up", opacity: 1 },
        { actor: "ans1", opacity: 1, dur: 200 },
        { actor: "ans1", x: ANSWER_X[0], y: ANSWER_Y, arc: 30, dur: 700 },
        { actor: "ans2", opacity: 1, dur: 200, at: 700 },
        { actor: "ans2", x: ANSWER_X[1], y: ANSWER_Y, arc: 30, dur: 700 },
        { actor: "ans3", opacity: 1, dur: 200, at: 1200 },
        { actor: "ans3", x: ANSWER_X[2], y: ANSWER_Y, arc: 30, dur: 700 },
        { actor: "ans4", opacity: 1, dur: 200, at: 1700 },
        { actor: "ans4", x: ANSWER_X[3], y: ANSWER_Y, arc: 30, dur: 700 },
        { actor: "answer-label", opacity: 1 },
      ],
    },
  ],
};

export default scene;
