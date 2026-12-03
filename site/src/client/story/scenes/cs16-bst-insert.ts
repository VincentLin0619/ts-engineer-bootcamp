// CS 16 §2 「二元搜尋樹：左邊小、右邊大」: putting 50, 30, 70, 20, 40, 60, 80
// into a binary search tree in that order. Each new value walks down from
// the root (the path lights up) and hangs where the way runs out; every
// arrow is labelled with the comparison that sent the value there.

import type { ActorSpec, StoryScene } from "../types.ts";

const R = 24;

type Spot = { x: number; y: number };

const AT: Record<number, Spot> = {
  50: { x: 240, y: 70 },
  30: { x: 130, y: 160 },
  70: { x: 350, y: 160 },
  20: { x: 70, y: 250 },
  40: { x: 190, y: 250 },
  60: { x: 290, y: 250 },
  80: { x: 410, y: 250 },
};

function spot(value: number): Spot {
  const found = AT[value];
  if (!found) throw new Error(`no place for ${value}`);
  return found;
}

/** A value in the tree, hidden until it is put in. */
function node(value: number): ActorSpec {
  const at = spot(value);
  return {
    id: `n${value}`,
    kind: "node",
    x: at.x,
    y: at.y,
    text: { t: String(value) },
    opacity: 0,
    scale: 0.6,
  };
}

/** An arrow from the edge of a parent to the edge of its child. */
function edge(parent: number, child: number): ActorSpec {
  const from = spot(parent);
  const to = spot(child);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const round = (n: number): number => Math.round(n * 10) / 10;
  const x = from.x + ux * (R + 3);
  const y = from.y + uy * (R + 3);
  return {
    id: `a${parent}-${child}`,
    kind: "arrow",
    x: round(x),
    y: round(y),
    dx: round(to.x - ux * (R + 3) - x),
    dy: round(to.y - uy * (R + 3) - y),
    opacity: 0,
  };
}

/**
 * The comparison beside an arrow, on its outer side: left of an arrow that
 * goes left, right of one that goes right, so it never crosses the line.
 */
function rule(parent: number, child: number, x: number, y: number): ActorSpec {
  const left = child < parent;
  return {
    id: `r${parent}-${child}`,
    kind: "label",
    x,
    y,
    size: 13,
    anchor: left ? "end" : "start",
    text: { t: `比 ${parent} ${left ? "小" : "大"}` },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs16-bst-insert",
  title: "依序放進二元搜尋樹",
  alt: "依序放進 50、30、70、20、40、60、80。50 是根；30 比 50 小放左邊，70 比 50 大放右邊；20 和 40 分別掛在 30 的左右，60 和 80 分別掛在 70 的左右。每條箭頭旁寫著比較的結果，例如「比 50 小」。最後標出 50 的左子樹，40 在 30 的右邊、也在 50 的左子樹裡。",
  floor: null,
  actors: [
    // Behind everything: the highlight for 50's left subtree.
    {
      id: "left-tree",
      kind: "bar",
      x: 129,
      y: 205,
      w: 182,
      h: 150,
      opacity: 0,
    },
    edge(50, 30),
    edge(50, 70),
    edge(30, 20),
    edge(30, 40),
    edge(70, 60),
    edge(70, 80),
    rule(50, 30, 180, 110),
    rule(50, 70, 300, 110),
    rule(30, 20, 88, 204),
    rule(30, 40, 172, 204),
    rule(70, 60, 308, 204),
    rule(70, 80, 392, 204),
    node(50),
    node(30),
    node(70),
    node(20),
    node(40),
    node(60),
    node(80),
    {
      // The value being put in, coming in from above the root.
      id: "put",
      kind: "pill",
      x: 240,
      y: 22,
      w: 92,
      text: { t: "放進 50" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "放進 50：樹是空的，50 成為根。",
      changes: [
        { actor: "put", opacity: 1 },
        { actor: "n50", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "放進 30：比 50 小，往左。放進 70：比 50 大，往右。",
      changes: [
        { actor: "put", text: { t: "放進 30、70" } },
        { actor: "n50", pulse: true },
        { actor: "a50-30", opacity: 1 },
        { actor: "r50-30", opacity: 1, at: "with" },
        { actor: "n30", opacity: 1, scale: 1 },
        { actor: "a50-70", opacity: 1 },
        { actor: "r50-70", opacity: 1, at: "with" },
        { actor: "n70", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "放進 20：比 50 小往左，比 30 也小，再往左。",
      changes: [
        { actor: "put", text: { t: "放進 20" } },
        { actor: "n50", tone: "active", pulse: true },
        { actor: "a50-30", tone: "active" },
        { actor: "n30", tone: "active", pulse: true },
        { actor: "a30-20", opacity: 1, tone: "active" },
        { actor: "r30-20", opacity: 1, at: "with" },
        { actor: "n20", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "放進 40：比 50 小往左，比 30 大，往右。",
      changes: [
        { actor: "put", text: { t: "放進 40" } },
        { actor: "a30-20", tone: "none" },
        { actor: "n20", tone: "none", at: "with" },
        { actor: "n50", pulse: true },
        { actor: "n30", pulse: true },
        { actor: "a30-40", opacity: 1, tone: "active" },
        { actor: "r30-40", opacity: 1, at: "with" },
        { actor: "n40", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption:
        "放進 60、80：都比 50 大往右；60 比 70 小往左，80 比 70 大往右。",
      changes: [
        { actor: "put", text: { t: "放進 60、80" } },
        { actor: "a50-30", tone: "none" },
        { actor: "n30", tone: "none", at: "with" },
        { actor: "a30-40", tone: "none", at: "with" },
        { actor: "n40", tone: "none", at: "with" },
        { actor: "a50-70", tone: "active" },
        { actor: "n70", tone: "active", pulse: true },
        { actor: "a70-60", opacity: 1, tone: "active" },
        { actor: "r70-60", opacity: 1, at: "with" },
        { actor: "n60", opacity: 1, scale: 1, tone: "active" },
        { actor: "a70-80", opacity: 1, tone: "active" },
        { actor: "r70-80", opacity: 1, at: "with" },
        { actor: "n80", opacity: 1, scale: 1, tone: "active" },
      ],
      focus: ["n70", "n60", "n80"],
    },
    {
      caption: "40 在 30 的右邊，比 30 大；也在 50 的左子樹裡，比 50 小。",
      changes: [
        { actor: "put", opacity: 0 },
        { actor: "n50", tone: "none", at: "with" },
        { actor: "a50-70", tone: "none", at: "with" },
        { actor: "n70", tone: "none", at: "with" },
        { actor: "a70-60", tone: "none", at: "with" },
        { actor: "n60", tone: "none", at: "with" },
        { actor: "a70-80", tone: "none", at: "with" },
        { actor: "n80", tone: "none", at: "with" },
        { actor: "left-tree", opacity: 1, dur: 400 },
        { actor: "n40", tone: "active", pulse: true },
        { actor: "r30-40", text: { t: { text: "比 30 大", tone: "active" } } },
        { actor: "r50-30", text: { t: { text: "比 50 小", tone: "active" } } },
      ],
      focus: ["left-tree", "n40"],
    },
  ],
};

export default scene;
