// CS 07, 「四種常見的 Big-O」: the questions to ask of a piece of code to
// find its Big-O. Is there a loop? Does the number of rounds depend on n?
// Is there another loop over n inside it? Each answer points at one of the
// four results, using the lesson's own examples: `shelf[4]`, a fixed 100
// rounds, binary search, `indexOfBook` and `hasDuplicate`.

import type { StoryScene } from "../types.ts";

// Height of each result, top to bottom: O(1), O(log n), O(n), O(n²).
const ROW = [130, 170, 210, 250] as const;
const RESULT_X = 400;
// SVG text drops leading spaces, so the inner line is indented with
// no-break spaces to show it sits inside the loop.
const INDENT = "\u00a0\u00a0";

const scene: StoryScene = {
  id: "cs07-big-o-questions",
  title: "看一段程式，問出 Big-O",
  alt: "左邊是你和一個對話泡泡，右上是一段程式，右邊是四個答案 O(1)、O(log n)、O(n)、O(n²)。依序問：有迴圈嗎？圈數和 n 有關嗎？迴圈裡面還有迴圈嗎？shelf[4] 和固定 100 圈是 O(1)，二分搜尋是 O(log n)，indexOfBook 是 O(n)，hasDuplicate 是 O(n²)。",
  actors: [
    { id: "you", kind: "person", x: 84, y: 226, text: { label: "你" } },
    {
      id: "ask",
      kind: "bubble",
      x: 196,
      y: 150,
      w: 160,
      text: { t: "有迴圈嗎？" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "code",
      kind: "card",
      x: 322,
      y: 60,
      w: 240,
      rows: 2,
      text: { tag: "拿到一段程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "answer",
      kind: "arrow",
      x: 284,
      y: ROW[0],
      dx: 66,
      dy: 0,
      text: { t: "沒有" },
      opacity: 0,
    },
    {
      id: "o1",
      kind: "pill",
      x: RESULT_X,
      y: ROW[0],
      w: 84,
      tint: "muted",
      text: { t: "O(1)" },
      opacity: 0,
    },
    {
      id: "ologn",
      kind: "pill",
      x: RESULT_X,
      y: ROW[1],
      w: 84,
      tint: "muted",
      text: { t: "O(log n)" },
      opacity: 0,
    },
    {
      id: "on",
      kind: "pill",
      x: RESULT_X,
      y: ROW[2],
      w: 84,
      tint: "muted",
      text: { t: "O(n)" },
      opacity: 0,
    },
    {
      id: "on2",
      kind: "pill",
      x: RESULT_X,
      y: ROW[3],
      w: 84,
      tint: "muted",
      text: { t: "O(n²)" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "拿到一段程式，先找迴圈：有迴圈嗎？`find`、`filter`、`map` 也算。",
      changes: [
        { actor: "code", opacity: 1, scale: 1 },
        { actor: "code", text: { r1: "shelf[4]" }, typing: true },
        { actor: "ask", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`shelf[4]` 沒有迴圈：O(1)，不管資料有多少，步驟數都一樣。",
      changes: [
        { actor: "answer", opacity: 1 },
        { actor: "o1", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "這段有迴圈，就再問：圈數和資料量 n 有關嗎？",
      focus: ["code", "ask"],
      changes: [
        { actor: "answer", opacity: 0 },
        { actor: "o1", tone: "none", at: "with" },
        { actor: "answer", text: { t: "無關" } },
        {
          actor: "code",
          text: { r1: "固定跑 100 圈的迴圈" },
          typing: true,
          at: "with",
        },
        { actor: "ask", text: { t: "圈數和 n 有關嗎？" } },
      ],
    },
    {
      caption: "固定跑 100 圈，和 n 無關：一樣是 O(1)。",
      changes: [
        { actor: "answer", opacity: 1 },
        { actor: "o1", tone: "ok" },
        { actor: "o1", pulse: true },
      ],
    },
    {
      caption: "二分搜尋每一圈把剩下的砍一半：O(log n)。",
      changes: [
        { actor: "code", text: { r1: "二分搜尋：每圈丟掉一半" }, typing: true },
        { actor: "o1", tone: "none", at: "with" },
        { actor: "answer", y: ROW[1], text: { t: "砍一半" } },
        { actor: "ologn", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "`indexOfBook` 資料有幾筆就跑幾圈，再問：迴圈裡面還有迴圈嗎？",
      changes: [
        { actor: "answer", opacity: 0 },
        { actor: "ologn", tone: "none", at: "with" },
        { actor: "answer", y: ROW[2], text: { t: "沒有" }, dur: 10 },
        {
          actor: "code",
          text: {
            tag: "indexOfBook",
            r1: "for (… < shelf.length …) {",
            r2: `${INDENT}if (shelf[i] === title)`,
          },
          typing: true,
        },
        { actor: "ask", text: { t: "裡面還有迴圈嗎？" } },
      ],
    },
    {
      caption: "迴圈裡面沒有跟 n 有關的迴圈：O(n)。",
      changes: [
        { actor: "answer", opacity: 1 },
        { actor: "on", opacity: 1, tone: "ok" },
      ],
    },
    {
      caption: "`hasDuplicate` 迴圈裡面還有跟 n 有關的迴圈：O(n²)。",
      changes: [
        {
          actor: "code",
          text: {
            tag: "hasDuplicate",
            r1: "for (… < shelf.length …) {",
            r2: `${INDENT}for (let j = i + 1; …) {`,
          },
          typing: true,
        },
        { actor: "on", tone: "none", at: "with" },
        { actor: "answer", y: ROW[3], text: { t: "有" } },
        { actor: "on2", opacity: 1, tone: "ok" },
      ],
    },
  ],
};

export default scene;
