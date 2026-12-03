// CS 12, 「二分搜尋，再看一次」: the lesson's table, finding where 25 goes in
// [10, 20, 20, 30, 40]. left is included, right is not; look at the middle,
// cut the range in half, and stop when left and right meet. Cells outside
// [left, right) are dimmed.

import type { ActorSpec, StoryScene } from "../types.ts";

// Centre x of index 0…5; index 5 is just past the end (the array's length).
const AT = [128, 184, 240, 296, 352, 408] as const;
const ROW_Y = 148;
const VALUES = [10, 20, 20, 30, 40] as const;
// Arrows above the row (middle, right) and below it (left).
const ABOVE_Y = 72;
const BELOW_Y = 250;

const cells: ActorSpec[] = VALUES.map((value, index) => ({
  id: `cell-${index}`,
  kind: "cell",
  x: AT[index] ?? 0,
  y: ROW_Y,
  w: 48,
  text: { v: String(value), i: String(index) },
}));

const scene: StoryScene = {
  id: "cs12-binary-search",
  title: "二分搜尋：找 25 的插入位置",
  alt: "排好的陣列 10 20 20 30 40，要找 25 的插入位置。一開始 left 指第 0 格、right 指陣列長度 5。看正中間第 2 格的 20，比 25 小，left 變成 3；看第 4 格的 40，不比 25 小，right 變成 4；看第 3 格的 30，不比 25 小，right 變成 3。left 和 right 碰在一起，答案是 3。",
  floor: null,
  actors: [
    {
      id: "target",
      kind: "label",
      x: 240,
      y: 28,
      size: 15,
      mono: true,
      text: { t: "target = 25" },
    },
    ...cells,
    {
      id: "end-index",
      kind: "label",
      x: AT[5],
      y: ROW_Y + 36,
      size: 13,
      text: { t: "5" },
    },
    {
      id: "mid",
      kind: "arrow",
      x: AT[2],
      y: ABOVE_Y,
      dx: 0,
      dy: 48,
      tone: "active",
      text: { t: "中間" },
      opacity: 0,
    },
    {
      id: "right",
      kind: "arrow",
      x: AT[5],
      y: ABOVE_Y,
      dx: 0,
      dy: 48,
      text: { t: "right" },
      opacity: 0,
    },
    {
      id: "left",
      kind: "arrow",
      x: AT[0],
      y: BELOW_Y,
      dx: 0,
      dy: -46,
      text: { t: "left" },
      opacity: 0,
    },
    {
      id: "answer",
      kind: "pill",
      x: AT[3],
      y: 278,
      w: 84,
      tint: "pine",
      text: { t: "答案是 3" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "`left = 0`、`right` = 陣列長度 5：答案可能在的範圍。",
      changes: [
        { actor: "left", opacity: 1 },
        { actor: "right", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`left < right`，範圍裡還有東西：看正中間第 2 格。",
      changes: [
        { actor: "mid", opacity: 1 },
        { actor: "cell-2", tone: "active", at: "with" },
      ],
    },
    {
      caption: "20 比 25 小，答案在右邊：`left` = 中間 + 1 = 3。",
      changes: [
        { actor: "mid", opacity: 0 },
        { actor: "left", x: AT[3], dur: 700 },
        { actor: "cell-0", tone: "dim", at: "with" },
        { actor: "cell-1", tone: "dim", at: "with" },
        { actor: "cell-2", tone: "dim", at: "with" },
      ],
    },
    {
      caption: "範圍少了一半，還是 `left < right`：正中間是第 4 格。",
      changes: [
        { actor: "mid", x: AT[4], dur: 10 },
        { actor: "mid", opacity: 1 },
        { actor: "cell-4", tone: "active", at: "with" },
      ],
    },
    {
      caption: "40 不比 25 小，答案在這裡或左邊：`right` = 中間 = 4。",
      changes: [
        { actor: "mid", opacity: 0 },
        { actor: "right", x: AT[4], dur: 700 },
        { actor: "cell-4", tone: "dim", at: "with" },
      ],
    },
    {
      caption: "正中間是第 3 格，30 不比 25 小：`right` = 3。",
      changes: [
        { actor: "mid", x: AT[3], dur: 10 },
        { actor: "mid", opacity: 1 },
        { actor: "cell-3", tone: "active", at: "with" },
        { actor: "mid", opacity: 0, at: 1400 },
        { actor: "right", x: AT[3], dur: 700 },
        { actor: "cell-3", tone: "dim", at: "with" },
      ],
    },
    {
      caption: "`left` 和 `right` 碰在一起了：答案是 `left`，也就是 3。",
      changes: [
        { actor: "left", tone: "ok" },
        { actor: "right", tone: "ok", at: "with" },
        { actor: "cell-3", text: { i: { text: "3", tone: "ok" } }, at: "with" },
        { actor: "answer", opacity: 1 },
      ],
    },
  ],
};

export default scene;
