// CS 09, 「在陣列中間插入或刪除」: putting 15 into index 1 of 10 20 30 40.
// Seats must stay consecutive, so everyone from index 1 on moves one seat
// right, starting with the last one (40, then 30, then 20); then 15 sits in
// the seat that came free. Each value is its own cell laid over an empty
// seat, so the move is a slide from one seat to the next.

import type { StoryScene } from "../types.ts";

const ROW_Y = 170;
// Centre x of seat `index`.
const seatX = (index: number): number => 112 + index * 64;

const scene: StoryScene = {
  id: "cs09-array-insert",
  title: "插在中間：後面的人全部要挪",
  alt: "一排五個連號的座位，索引 0 到 4，前四個坐著 10、20、30、40。新朋友 15 要坐索引 1：先把 40 往右挪一格，再挪 30，再挪 20，索引 1 空出來後，15 坐進去，變成 10 15 20 30 40。",
  floor: null,
  actors: [
    ...[0, 1, 2, 3, 4].map((index) => ({
      id: `seat${index}`,
      kind: "cell" as const,
      x: seatX(index),
      y: ROW_Y,
      w: 56,
      tint: "muted" as const,
      // Empty seats stay faint, so the people sitting in them stand out.
      tone: "dim" as const,
      text: { i: `[${index}]` },
      opacity: 0,
    })),
    ...["10", "20", "30", "40"].map((value, index) => ({
      id: `v${value}`,
      kind: "cell" as const,
      x: seatX(index),
      y: ROW_Y,
      w: 56,
      text: { v: value },
      opacity: 0,
    })),
    {
      id: "v15",
      kind: "cell",
      x: seatX(1),
      y: 72,
      w: 56,
      tint: "gold",
      text: { v: "15" },
      opacity: 0,
    },
    {
      id: "aim",
      kind: "arrow",
      x: seatX(1),
      y: 102,
      dx: 0,
      dy: 38,
      text: { t: "索引 1" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "原本四個人連號坐著：10 20 30 40，後面還有一個空位。",
      changes: [
        { actor: "seat0", opacity: 1 },
        { actor: "seat1", opacity: 1, at: "with" },
        { actor: "seat2", opacity: 1, at: "with" },
        { actor: "seat3", opacity: 1, at: "with" },
        { actor: "seat4", opacity: 1, at: "with" },
        { actor: "v10", opacity: 1, at: 300 },
        { actor: "v20", opacity: 1, at: 450 },
        { actor: "v30", opacity: 1, at: 600 },
        { actor: "v40", opacity: 1, at: 750 },
      ],
    },
    {
      caption: "新朋友 15 要坐第二個位子（索引 1），座位又必須連號。",
      changes: [
        { actor: "v15", opacity: 1 },
        { actor: "aim", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "從最後一個人開始挪：40 往右挪一格。",
      changes: [{ actor: "v40", x: seatX(4), tone: "active" }],
    },
    {
      caption: "接著 30 往右挪一格。從前面開始挪的話，20 會蓋掉 30。",
      changes: [
        { actor: "v40", tone: "none" },
        { actor: "v30", x: seatX(3), tone: "active", at: "with" },
      ],
    },
    {
      caption: "再把 20 往右挪一格，索引 1 的位子空出來了。",
      changes: [
        { actor: "v30", tone: "none" },
        { actor: "v20", x: seatX(2), tone: "active", at: "with" },
      ],
    },
    {
      caption: "15 坐進空出來的位子。後面 3 個人都挪過，最壞情況是 O(n)。",
      changes: [
        { actor: "v20", tone: "none" },
        { actor: "aim", opacity: 0, at: "with" },
        { actor: "v15", y: ROW_Y },
        { actor: "v15", pulse: true },
      ],
    },
  ],
};

export default scene;
