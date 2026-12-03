// CS 04, 「一步一步跑完一段程式」: the program counter as a bookmark in the
// recipe. Instructions 3–8 of the lesson's second program; the bookmark
// moves down one line after an ordinary instruction, and a jump moves it
// somewhere else: back to 3 to do it again (repeat), ahead to 8 to skip a
// part (a decision). The last beat replays the 「不用」 road from line 6.

import type { StoryScene } from "../types.ts";

// Centre y of instruction lines 3–8 in the file below.
const ROW = { 3: 108, 4: 130, 5: 152, 6: 174, 7: 196, 8: 218 } as const;

const scene: StoryScene = {
  id: "cs04-jump",
  title: "書籤往下移，也會跳",
  alt: "一頁程式列出指令 3 到指令 8，左邊夾著一張書籤（程式計數器）。書籤從指令 3 一格一格往下移到指令 4、5、6；指令 6 的答案是「要」時，書籤跳回指令 3 再做一次；再到指令 4 時答案是「大於」，書籤跳到指令 8，略過中間。最後一拍示範指令 6 答「不用」時，書籤往下移到指令 7 結束。",
  floor: null,
  actors: [
    {
      id: "prog",
      kind: "file",
      x: 232,
      y: 150,
      w: 210,
      rows: 6,
      text: {
        name: "程式（食譜）",
        l1: "指令 3：A 加 B，結果放回 A",
        l2: "指令 4：A 大於 10 嗎？",
        l3: "指令 5：把 A 寫回記憶體",
        l4: "指令 6：還要再加一次嗎？",
        l5: "指令 7：結束",
        l6: "指令 8：另一段處理",
      },
    },
    {
      id: "line",
      kind: "bar",
      x: 232,
      y: ROW[3],
      w: 198,
      h: 20,
      tint: "gold",
      opacity: 0,
    },
    {
      id: "mark",
      kind: "pill",
      x: 98,
      y: ROW[3],
      w: 48,
      tint: "gold",
      text: { t: "書籤" },
      opacity: 0,
    },
    // The answer to the question on the current line.
    { id: "answer", kind: "pill", x: 372, y: ROW[4], w: 54, opacity: 0 },
    // Where a jump moves the bookmark: back up from 6 to 3, ahead from 4 to 8.
    {
      id: "back",
      kind: "arrow",
      x: 62,
      y: ROW[6],
      dx: 0,
      dy: ROW[3] - ROW[6],
      opacity: 0,
    },
    {
      id: "ahead",
      kind: "arrow",
      x: 40,
      y: ROW[4],
      dx: 0,
      dy: ROW[8] - ROW[4],
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "書籤（程式計數器）夾在指令 3：A 加 B，結果放回 A。",
      changes: [
        { actor: "line", opacity: 1 },
        { actor: "mark", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "做完一個指令，書籤往下移一格，到指令 4：A 大於 10 嗎？",
      changes: [
        { actor: "line", y: ROW[4] },
        { actor: "mark", y: ROW[4], at: "with" },
      ],
    },
    {
      caption: "不大於：書籤照常往下移，到指令 5，把 A 寫回記憶體。",
      changes: [
        { actor: "answer", text: { t: "不大於" }, dur: 10 },
        { actor: "answer", opacity: 1, tone: "active" },
        { actor: "line", y: ROW[5] },
        { actor: "mark", y: ROW[5], at: "with" },
      ],
    },
    {
      caption: "做完，書籤往下移到指令 6：還要再加一次嗎？",
      changes: [
        { actor: "answer", opacity: 0 },
        { actor: "line", y: ROW[6], at: "with" },
        { actor: "mark", y: ROW[6], at: "with" },
      ],
    },
    {
      caption: "要：書籤跳回指令 3，把同一段再做一次，這就是重複。",
      focus: ["back", "mark", "line"],
      changes: [
        { actor: "answer", y: ROW[6], text: { t: "要" }, dur: 10 },
        { actor: "answer", opacity: 1 },
        { actor: "back", opacity: 1, tone: "active" },
        { actor: "line", y: ROW[3], dur: 800 },
        { actor: "mark", y: ROW[3], at: "with", dur: 800 },
      ],
    },
    {
      caption: "又到指令 4，這次如果大於：書籤跳到指令 8，略過一段，這是判斷。",
      focus: ["ahead", "mark", "line"],
      changes: [
        { actor: "answer", opacity: 0 },
        { actor: "back", tone: "dim", at: "with" },
        { actor: "line", y: ROW[4] },
        { actor: "mark", y: ROW[4], at: "with" },
        { actor: "answer", y: ROW[4], text: { t: "大於" }, dur: 10 },
        { actor: "answer", opacity: 1 },
        { actor: "ahead", opacity: 1, tone: "active" },
        { actor: "line", y: ROW[8], dur: 900 },
        { actor: "mark", y: ROW[8], at: "with", dur: 900 },
      ],
    },
    {
      caption: "如果指令 6 的答案是不用：書籤往下移到指令 7，結束。",
      focus: ["answer", "mark", "line"],
      changes: [
        { actor: "answer", opacity: 0 },
        { actor: "ahead", tone: "dim", at: "with" },
        { actor: "line", opacity: 0, at: "with" },
        { actor: "mark", opacity: 0, at: "with" },
        { actor: "line", y: ROW[6], dur: 10 },
        { actor: "mark", y: ROW[6], at: "with", dur: 10 },
        { actor: "answer", y: ROW[6], text: { t: "不用" }, dur: 10 },
        { actor: "line", opacity: 1 },
        { actor: "mark", opacity: 1, at: "with" },
        { actor: "answer", opacity: 1, at: "with" },
        { actor: "line", y: ROW[7] },
        { actor: "mark", y: ROW[7], at: "with" },
      ],
    },
  ],
};

export default scene;
