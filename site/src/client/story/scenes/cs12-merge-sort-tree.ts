// CS 12, 「合併排序：拆成兩半，排好再合併」: the lesson's tree for 4 2 5 1,
// grown one level per beat. First split down to single cards, then merge
// back up: 2 4, 1 5, and finally 1 2 4 5.

import type { ActorSpec, StoryScene } from "../types.ts";

type Spot = { id: string; x: number; y: number; w: number; v: string };

// Rows of the tree, top to bottom.
const ROW = [30, 104, 178, 252, 326] as const;
const MID = 240;

const top: Spot = { id: "all", x: MID, y: ROW[0], w: 92, v: "4 2 5 1" };
const left: Spot = { id: "left", x: 140, y: ROW[1], w: 64, v: "4 2" };
const right: Spot = { id: "right", x: 340, y: ROW[1], w: 64, v: "5 1" };
const one4: Spot = { id: "one-4", x: 104, y: ROW[2], w: 46, v: "4" };
const one2: Spot = { id: "one-2", x: 176, y: ROW[2], w: 46, v: "2" };
const one5: Spot = { id: "one-5", x: 304, y: ROW[2], w: 46, v: "5" };
const one1: Spot = { id: "one-1", x: 376, y: ROW[2], w: 46, v: "1" };
const mergedLeft: Spot = {
  id: "merged-left",
  x: 140,
  y: ROW[3],
  w: 64,
  v: "2 4",
};
const mergedRight: Spot = {
  id: "merged-right",
  x: 340,
  y: ROW[3],
  w: 64,
  v: "1 5",
};
const sorted: Spot = { id: "sorted", x: MID, y: ROW[4], w: 92, v: "1 2 4 5" };

function cell(spot: Spot, shown: boolean): ActorSpec {
  return {
    id: spot.id,
    kind: "cell",
    x: spot.x,
    y: spot.y,
    w: spot.w,
    text: { v: spot.v },
    opacity: shown ? 1 : 0,
  };
}

// A solid arrow from the bottom of one cell to the top of the next row,
// leaning toward the other cell without leaving either cell's width.
function link(from: Spot, to: Spot): ActorSpec {
  const side = Math.sign(to.x - from.x);
  const startX =
    from.x + side * Math.min(Math.abs(to.x - from.x), from.w / 2 - 12);
  const endX = to.x - side * Math.min(Math.abs(to.x - from.x), to.w / 2 - 12);
  const startY = from.y + 25;
  return {
    id: `${from.id}-to-${to.id}`,
    kind: "arrow",
    x: startX,
    y: startY,
    dx: endX - startX,
    dy: to.y - 25 - startY,
    opacity: 0,
  };
}

function label(id: string, y: number, t: string): ActorSpec {
  return { id, kind: "label", x: MID, y, size: 14, text: { t }, opacity: 0 };
}

const scene: StoryScene = {
  id: "cs12-merge-sort-tree",
  title: "合併排序：拆到一張，再兩兩合併",
  alt: "最上面是 4 2 5 1。先拆成兩半 4 2 和 5 1，再各自拆成 4、2、5、1 四張單獨的牌；接著往下合併：4 和 2 合併成 2 4，5 和 1 合併成 1 5，最後 2 4 和 1 5 合併成 1 2 4 5。",
  height: 360,
  floor: null,
  actors: [
    cell(top, true),
    ...[left, right, one4, one2, one5, one1, mergedLeft, mergedRight].map(
      (spot) => cell(spot, false),
    ),
    cell(sorted, false),
    link(top, left),
    link(top, right),
    link(left, one4),
    link(left, one2),
    link(right, one5),
    link(right, one1),
    link(one4, mergedLeft),
    link(one2, mergedLeft),
    link(one5, mergedRight),
    link(one1, mergedRight),
    link(mergedLeft, sorted),
    link(mergedRight, sorted),
    label("split", (ROW[0] + ROW[1]) / 2, "拆成兩半"),
    label("split-again", (ROW[1] + ROW[2]) / 2, "再拆"),
    label("merge", (ROW[2] + ROW[3]) / 2, "合併"),
    label("merge-last", (ROW[3] + ROW[4]) / 2, "合併"),
  ],
  beats: [
    {
      caption: "把 `4 2 5 1` 拆成左右兩半：`4 2` 和 `5 1`。",
      changes: [
        { actor: "split", opacity: 1 },
        { actor: "all-to-left", opacity: 1, at: "with" },
        { actor: "all-to-right", opacity: 1, at: "with" },
        { actor: "left", opacity: 1, tone: "active" },
        { actor: "right", opacity: 1, tone: "active", at: "with" },
      ],
    },
    {
      caption: "兩半再拆，拆到只剩一張：一張牌本來就是排好的。",
      changes: [
        { actor: "left", tone: "none" },
        { actor: "right", tone: "none", at: "with" },
        { actor: "split-again", opacity: 1, at: "with" },
        { actor: "left-to-one-4", opacity: 1, at: "with" },
        { actor: "left-to-one-2", opacity: 1, at: "with" },
        { actor: "right-to-one-5", opacity: 1, at: "with" },
        { actor: "right-to-one-1", opacity: 1, at: "with" },
        { actor: "one-4", opacity: 1, tone: "ok" },
        { actor: "one-2", opacity: 1, tone: "ok", at: "with" },
        { actor: "one-5", opacity: 1, tone: "ok", at: "with" },
        { actor: "one-1", opacity: 1, tone: "ok", at: "with" },
      ],
    },
    {
      caption: "往回合併：`4` 和 `2` 合併成排好的 `2 4`。",
      changes: [
        { actor: "merge", opacity: 1 },
        { actor: "one-4-to-merged-left", opacity: 1, at: "with" },
        { actor: "one-2-to-merged-left", opacity: 1, at: "with" },
        { actor: "merged-left", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "`5` 和 `1` 合併成排好的 `1 5`。",
      changes: [
        { actor: "merged-left", tone: "ok" },
        { actor: "one-5-to-merged-right", opacity: 1, at: "with" },
        { actor: "one-1-to-merged-right", opacity: 1, at: "with" },
        { actor: "merged-right", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "最後把 `2 4` 和 `1 5` 合併成 `1 2 4 5`。",
      changes: [
        { actor: "merged-right", tone: "ok" },
        { actor: "merge-last", opacity: 1, at: "with" },
        { actor: "merged-left-to-sorted", opacity: 1, at: "with" },
        { actor: "merged-right-to-sorted", opacity: 1, at: "with" },
        { actor: "sorted", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "排好了：每往下一層就分成兩半，約 log₂ n 層，每層合併約 n 次。",
      changes: [{ actor: "sorted", tone: "ok", pulse: true }],
    },
  ],
};

export default scene;
