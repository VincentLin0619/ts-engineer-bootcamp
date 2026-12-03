// CS 05, 「演算法：寫給電腦的食譜」: the exam-paper algorithm that finds the
// highest score. Walks the steps on three plain scores, 60, 85, 70 (not the
// ones in 「動手想一想」, so the exercise stays unsolved): take the first
// paper, ask 「還有下一張嗎？」,
// compare with 「目前最高」, update or go back to step 2, and stop with the
// answer when no paper is left.

import type { StoryScene } from "../types.ts";

// Where 「目前最高」 sits; copied scores fly here.
const BEST = { x: 392, y: 166 } as const;
const ASK = "比「目前最高」還高嗎？";

const scene: StoryScene = {
  id: "cs05-exam-max",
  title: "從一疊考卷找出最高分",
  alt: "上面是三張考卷，分數 60、85、70；右邊一格記著「目前最高」。你先把 60 記成目前最高，接著一張一張看：還有下一張就拿起來比一比，85 比較高就改記 85，70 沒有比較高就不改；沒有下一張時，目前最高的 85 就是答案。",
  actors: [
    { id: "you", kind: "person", x: 52, y: 226, text: { label: "你" } },
    {
      id: "p1",
      kind: "cell",
      x: 170,
      y: 62,
      w: 50,
      text: { v: "60", i: "第 1 張" },
    },
    {
      id: "p2",
      kind: "cell",
      x: 228,
      y: 62,
      w: 50,
      text: { v: "85", i: "第 2 張" },
    },
    {
      id: "p3",
      kind: "cell",
      x: 286,
      y: 62,
      w: 50,
      text: { v: "70", i: "第 3 張" },
    },
    {
      id: "best",
      kind: "cell",
      x: BEST.x,
      y: BEST.y,
      w: 76,
      tint: "gold",
      text: { i: "目前最高" },
    },
    {
      id: "copy60",
      kind: "pill",
      x: 170,
      y: 62,
      w: 44,
      text: { t: "60" },
      opacity: 0,
    },
    {
      id: "copy85",
      kind: "pill",
      x: 228,
      y: 62,
      w: 44,
      text: { t: "85" },
      opacity: 0,
    },
    {
      id: "ask",
      kind: "bubble",
      x: 210,
      y: 168,
      w: 190,
      text: { t: "還有下一張嗎？" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "answer",
      kind: "pill",
      x: 210,
      y: 228,
      w: 100,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "done",
      kind: "badge",
      glyph: "check",
      x: 428,
      y: 144,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "is-answer",
      kind: "label",
      x: BEST.x,
      y: 232,
      size: 14,
      text: { t: "就是答案" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "拿起第一張，把它的分數 60 記成「目前最高」。",
      changes: [
        { actor: "p1", tone: "active" },
        { actor: "copy60", opacity: 1, dur: 200 },
        { actor: "copy60", x: BEST.x, y: BEST.y, arc: 30, dur: 900 },
        { actor: "best", text: { v: "60" }, tone: "active" },
        { actor: "copy60", opacity: 0, at: "with" },
      ],
    },
    {
      caption: "開始一張一張看：還有下一張嗎？還有，就拿起下一張。",
      changes: [
        { actor: "best", tone: "none" },
        { actor: "ask", opacity: 1, scale: 1, at: "with" },
        { actor: "answer", text: { t: "還有" }, opacity: 1 },
        { actor: "p1", tone: "dim" },
        { actor: "p2", tone: "active", at: "with" },
      ],
    },
    {
      caption: "比一比：85 比「目前最高」的 60 還高嗎？比較高。",
      changes: [
        { actor: "ask", text: { t: ASK } },
        { actor: "answer", text: { t: "比較高" }, at: "with" },
        { actor: "p2", pulse: true },
        { actor: "best", pulse: true, at: "with" },
      ],
    },
    {
      caption: "改記這張的分數：「目前最高」變成 85，再回到第 2 步。",
      changes: [
        { actor: "copy85", opacity: 1, dur: 200 },
        { actor: "copy85", x: BEST.x, y: BEST.y, arc: 30, dur: 900 },
        { actor: "best", text: { v: "85" }, tone: "active" },
        { actor: "copy85", opacity: 0, at: "with" },
      ],
    },
    {
      caption: "還有下一張嗎？還有，拿起 70 來比一比。",
      changes: [
        { actor: "best", tone: "none" },
        { actor: "ask", text: { t: "還有下一張嗎？" }, at: "with" },
        { actor: "answer", text: { t: "還有" }, at: "with" },
        { actor: "p2", tone: "dim" },
        { actor: "p3", tone: "active", at: "with" },
      ],
    },
    {
      caption: "70 沒有比 85 高：「目前最高」不改，直接回到第 2 步。",
      changes: [
        { actor: "ask", text: { t: ASK } },
        { actor: "answer", text: { t: "沒有比較高" }, at: "with" },
        { actor: "p3", pulse: true },
        { actor: "best", pulse: true, at: "with" },
      ],
    },
    {
      caption: "還有下一張嗎？沒有了：「目前最高」的 85 就是答案，結束。",
      changes: [
        { actor: "ask", text: { t: "還有下一張嗎？" } },
        { actor: "answer", text: { t: "沒有了" }, at: "with" },
        { actor: "p3", tone: "dim", at: "with" },
        { actor: "best", tone: "ok" },
        { actor: "done", opacity: 1, scale: 1, at: "with" },
        { actor: "is-answer", opacity: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
