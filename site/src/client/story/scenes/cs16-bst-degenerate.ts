// CS 16 §3 「平衡與退化」: putting the already sorted 10, 20, 30, 40, 50 into a
// binary search tree. Every new value is bigger than the ones before, so it
// always goes right and the tree becomes one line: height 5, the same as the
// number of nodes, which is CS 09's linked list, and searching is O(n).

import type { ActorSpec, StoryScene } from "../types.ts";

const R = 24;
const VALUES = [10, 20, 30, 40, 50] as const;
// Each node sits this far right of and below the one before it.
const STEP = { x: 70, y: 65 } as const;

function at(index: number): { x: number; y: number } {
  return { x: 70 + index * STEP.x, y: 40 + index * STEP.y };
}

const round = (n: number): number => Math.round(n * 10) / 10;

/** A value in the tree, hidden until it is put in. */
function node(index: number): ActorSpec {
  const { x, y } = at(index);
  return {
    id: `d${VALUES[index]}`,
    kind: "node",
    x,
    y,
    text: { t: String(VALUES[index]) },
    opacity: 0,
    scale: 0.6,
  };
}

/** The arrow from a node to the next one, edge to edge. */
function edge(index: number): ActorSpec {
  const from = at(index);
  const length = Math.hypot(STEP.x, STEP.y);
  const ux = STEP.x / length;
  const uy = STEP.y / length;
  const reach = R + 3;
  return {
    id: `a${VALUES[index]}`,
    kind: "arrow",
    x: round(from.x + ux * reach),
    y: round(from.y + uy * reach),
    dx: round(STEP.x - 2 * ux * reach),
    dy: round(STEP.y - 2 * uy * reach),
    opacity: 0,
  };
}

/** 「比 10 大」 below and left of the arrow, clear of both nodes. */
function rule(index: number): ActorSpec {
  const from = at(index);
  return {
    id: `r${VALUES[index]}`,
    kind: "label",
    x: from.x + STEP.x / 2 - 8,
    y: from.y + STEP.y / 2 + 16,
    size: 13,
    anchor: "end",
    text: { t: `比 ${VALUES[index]} 大` },
    opacity: 0,
  };
}

/** How many nodes the path has reached, right of each node. */
function count(index: number): ActorSpec {
  const { x, y } = at(index);
  return {
    id: `c${index + 1}`,
    kind: "label",
    x: x + 34,
    y: y + 5,
    size: 13,
    anchor: "start",
    text: { t: { text: String(index + 1), tone: "active" } },
    opacity: 0,
  };
}

/** A short note in the empty top-right corner. */
function note(id: string, y: number, text: string): ActorSpec {
  return {
    id,
    kind: "label",
    x: 300,
    y,
    anchor: "start",
    text: { t: text },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs16-bst-degenerate",
  title: "排好的值讓樹退化",
  alt: "依序放進 10、20、30、40、50。每個新值都比前面的大，全部往右掛，排成一條斜線，每條箭頭旁寫著「比 10 大」之類的比較。從上往下數有 5 個節點，高度是 5，等於節點數；它其實就是鏈結串列，找東西要一個一個看，是 O(n)。",
  height: 330,
  floor: null,
  actors: [
    ...[0, 1, 2, 3].map(edge),
    ...[0, 1, 2, 3].map(rule),
    ...[0, 1, 2, 3, 4].map(node),
    ...[0, 1, 2, 3, 4].map(count),
    note("height-note", 50, "高度 5 ＝ 節點數"),
    note("list-note", 78, "＝ 鏈結串列"),
    note("cost-note", 106, "找東西：O(n)"),
  ],
  beats: [
    {
      caption: "依序放進已經排好的 10、20、30、40、50：先放 10，成為根。",
      changes: [{ actor: "d10", opacity: 1, scale: 1 }],
    },
    {
      caption: "放進 20：比 10 大，往右掛。",
      changes: [
        { actor: "d10", pulse: true },
        { actor: "a10", opacity: 1 },
        { actor: "r10", opacity: 1, at: "with" },
        { actor: "d20", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "放進 30：比 10 大、比 20 也大，一路往右。",
      changes: [
        { actor: "d10", pulse: true },
        { actor: "d20", pulse: true },
        { actor: "a20", opacity: 1 },
        { actor: "r20", opacity: 1, at: "with" },
        { actor: "d30", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "40、50 也一樣：每個新值都比前面的大，全部往右掛。",
      changes: [
        { actor: "a30", opacity: 1 },
        { actor: "r30", opacity: 1, at: "with" },
        { actor: "d40", opacity: 1, scale: 1 },
        { actor: "a40", opacity: 1 },
        { actor: "r40", opacity: 1, at: "with" },
        { actor: "d50", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "這棵樹的高度是 5，等於節點數。",
      changes: [
        { actor: "c1", opacity: 1 },
        { actor: "c2", opacity: 1 },
        { actor: "c3", opacity: 1 },
        { actor: "c4", opacity: 1 },
        { actor: "c5", opacity: 1 },
        { actor: "height-note", opacity: 1 },
      ],
      focus: ["d20", "d40", "height-note"],
    },
    {
      caption: "它其實就是 CS 09 的鏈結串列：找東西要一個一個看，是 O(n)。",
      changes: [
        { actor: "list-note", opacity: 1 },
        { actor: "d10", tone: "active", pulse: true },
        { actor: "d20", tone: "active", pulse: true },
        { actor: "d30", tone: "active", pulse: true },
        { actor: "d40", tone: "active", pulse: true },
        { actor: "d50", tone: "active", pulse: true },
        { actor: "cost-note", opacity: 1 },
      ],
      focus: ["d20", "d40", "list-note", "cost-note"],
    },
  ],
};

export default scene;
