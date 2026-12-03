// CS 17, 「配置與釋放：借書和還書」: the first-fit counter on the lesson's
// 10-cell shelf, right after B was returned (A at 0–2, C at 5–7). Borrowing
// 1 cell (D) walks every box of the flowchart: start at 0, not enough, jump
// to the next free run, check again, mark it and return 3. Borrowing 3
// cells (E) then finds no run long enough and returns −1: fragmentation.

import type { Change, StoryScene } from "../types.ts";

const SHELF_Y = 214;
const LEFT = 96;
const STEP = 32;
/** Centre x of shelf cell `index`. */
const at = (index: number): number => LEFT + STEP * index;
/** Centre x of the two cells starting at `index`. */
const pair = (index: number): number => at(index) + STEP / 2;

// Who holds each cell after 還 B: ■ ■ ■ □ □ ■ ■ ■ □ □
const HOLDER = ["A", "A", "A", "", "", "C", "C", "C", "", ""] as const;

const cells = HOLDER.map((holder, index) => ({
  id: `c${index}`,
  kind: "cell" as const,
  x: at(index),
  y: SHELF_Y,
  w: 30,
  tint: holder === "" ? ("muted" as const) : ("gold" as const),
  text: { v: holder, i: String(index) },
  opacity: 0,
}));

const showShelf: Change[] = HOLDER.map((_, index) => ({
  actor: `c${index}`,
  opacity: 1,
  at: 60 * index,
}));

const scene: StoryScene = {
  id: "cs17-first-fit",
  title: "first fit：從第一格開始找空位",
  alt: "一排 10 格的書架，A 占 0 到 2 格、C 占 5 到 7 格。櫃台要借 1 格（D）：從第 0 格開始找，不夠就跳到下一段空格的開頭第 3 格，再檢查一次，夠了，標成占用並回傳 3。接著借 3 格（E）：第 4 格起只有 1 格、第 8 格起只有 2 格，後面沒有空格，回傳 −1。",
  actors: [
    ...cells,
    {
      id: "clerk",
      kind: "person",
      x: 40,
      y: 226,
      text: { label: "櫃台" },
    },
    {
      id: "ask",
      kind: "bubble",
      x: 132,
      y: 138,
      w: 200,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "request",
      kind: "pill",
      x: 150,
      y: 70,
      w: 110,
      text: { t: "借 1 格（D）" },
      opacity: 0,
    },
    {
      id: "result",
      kind: "pill",
      x: 300,
      y: 138,
      w: 96,
      tint: "foam",
      opacity: 0,
    },
    // The run being checked, laid over the shelf.
    {
      id: "run-1",
      kind: "bar",
      x: at(0),
      y: SHELF_Y,
      w: 36,
      h: 54,
      opacity: 0,
    },
    {
      id: "run-2",
      kind: "bar",
      x: pair(3),
      y: SHELF_Y,
      w: 68,
      h: 54,
      opacity: 0,
    },
    // Where the counter is looking now.
    {
      id: "here",
      kind: "arrow",
      x: at(0),
      y: 163,
      dx: 0,
      dy: 23,
      tone: "active",
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "書架有 10 格：A、C 借出去了，B 剛還回來。現在要借 1 格（D）。",
      changes: [...showShelf, { actor: "request", opacity: 1, at: 300 }],
    },
    {
      caption: "從第 0 格開始找：第 0 格已經借出去，連續的空格不夠。",
      changes: [
        { actor: "here", opacity: 1 },
        { actor: "run-1", opacity: 1, tone: "error", at: "with" },
        { actor: "ask", opacity: 1, scale: 1, at: "with" },
        {
          actor: "ask",
          text: { t: { text: "連續的空格夠嗎？不夠", tone: "error" } },
        },
      ],
    },
    {
      caption: "後面還有空格：跳到下一段空格的開頭，第 3 格。",
      changes: [
        { actor: "run-1", opacity: 0 },
        { actor: "ask", text: { t: "後面還有空格嗎？有" }, at: "with" },
        { actor: "here", x: at(3) },
      ],
    },
    {
      caption: "再檢查一次：從第 3 格起有 2 格空位，借 1 格夠了。",
      changes: [
        { actor: "run-2", opacity: 1, tone: "ok" },
        {
          actor: "ask",
          text: { t: { text: "連續的空格夠嗎？夠", tone: "ok" } },
          at: "with",
        },
      ],
    },
    {
      caption: "把第 3 格標成占用，回傳開頭的位置 `3`。",
      changes: [
        { actor: "run-2", opacity: 0 },
        { actor: "c3", text: { v: "D" }, tone: "ok", at: "with" },
        { actor: "c3", pulse: true },
        { actor: "result", opacity: 1, text: { t: "回傳 3" } },
      ],
    },
    {
      caption:
        "借 3 格（E）：從第 0 格找起，第 4 格起只有 1 格，第 8 格起只有 2 格。",
      focus: ["here", "run-1", "run-2"],
      changes: [
        { actor: "result", opacity: 0 },
        { actor: "request", text: { t: "借 3 格（E）" }, at: "with" },
        { actor: "here", x: at(0), dur: 500 },
        { actor: "here", x: at(4), dur: 600 },
        { actor: "run-1", x: at(4), dur: 10 },
        { actor: "run-1", opacity: 1, tone: "error" },
        {
          actor: "ask",
          text: { t: { text: "連續的空格夠嗎？不夠", tone: "error" } },
          at: "with",
        },
        { actor: "here", x: at(8), dur: 700 },
        { actor: "run-2", x: pair(8), dur: 10, at: "with" },
        { actor: "run-2", opacity: 1, tone: "error" },
      ],
    },
    {
      caption: "後面沒有空格了：借不到，回傳 −1。空位有 3 格，卻不連續。",
      changes: [
        {
          actor: "ask",
          text: { t: { text: "後面還有空格嗎？沒有", tone: "error" } },
        },
        {
          actor: "result",
          opacity: 1,
          tone: "error",
          text: { t: { text: "回傳 −1", tone: "error" } },
        },
      ],
    },
  ],
};

export default scene;
