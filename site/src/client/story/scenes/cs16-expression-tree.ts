// CS 16 §4 「走訪：前序、中序、後序」: `(3 + 4) * 2` drawn as a tree. The `*`
// that is worked out last sits on top; its left child is the `+` tree, its
// right child is 2. Walking it post-order gives CS 11's postfix expression
// `3 4 + 2 *`; pre-order and in-order give the other two lines.

import type { ActorSpec, StoryScene } from "../types.ts";

const R = 24;

type Spot = { x: number; y: number };

const TIMES: Spot = { x: 200, y: 48 };
const PLUS: Spot = { x: 120, y: 118 };
const TWO: Spot = { x: 280, y: 118 };
const THREE: Spot = { x: 45, y: 188 };
const FOUR: Spot = { x: 195, y: 188 };

// One row per walk, under the tree.
const ROW = [246, 272, 298] as const;

const round = (n: number): number => Math.round(n * 10) / 10;

/** A node of the tree, hidden until its beat. */
function node(id: string, at: Spot, t: string): ActorSpec {
  return {
    id,
    kind: "node",
    x: at.x,
    y: at.y,
    text: { t },
    opacity: 0,
    scale: 0.6,
  };
}

/** An arrow from the edge of a parent to the edge of its child. */
function edge(id: string, from: Spot, to: Spot): ActorSpec {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const reach = R + 3;
  return {
    id,
    kind: "arrow",
    x: round(from.x + ux * reach),
    y: round(from.y + uy * reach),
    dx: round(to.x - from.x - 2 * ux * reach),
    dy: round(to.y - from.y - 2 * uy * reach),
    opacity: 0,
  };
}

/** 「左邊」 or 「右邊」 on the outer side of an arrow. */
function side(id: string, x: number, y: number, left: boolean): ActorSpec {
  return {
    id,
    kind: "label",
    x,
    y,
    size: 13,
    anchor: left ? "end" : "start",
    text: { t: left ? "左邊" : "右邊" },
    opacity: 0,
  };
}

/** One walk: its name, then the order it writes down. */
function walk(id: string, y: number, name: string): ActorSpec[] {
  return [
    {
      id: `${id}-name`,
      kind: "label",
      x: 40,
      y: y + 5,
      size: 14,
      anchor: "start",
      text: { t: name },
      opacity: 0,
    },
    {
      id,
      kind: "label",
      x: 110,
      y: y + 5,
      anchor: "start",
      mono: true,
      text: { t: "" },
    },
  ];
}

const scene: StoryScene = {
  id: "cs16-expression-tree",
  title: "算式 (3 + 4) * 2 的樹",
  alt: "把 (3 + 4) * 2 畫成樹：最後才算的 * 在最上面，左邊是 +，右邊是 2；+ 的左邊是 3，右邊是 4。用後序走訪依序寫下 3 4 + 2 *，前序是 * + 3 4 2，中序是 3 + 4 * 2。",
  height: 320,
  floor: null,
  actors: [
    edge("to-plus", TIMES, PLUS),
    edge("to-two", TIMES, TWO),
    edge("to-three", PLUS, THREE),
    edge("to-four", PLUS, FOUR),
    side("left-plus", 146, 80, true),
    side("right-two", 254, 80, false),
    side("left-three", 70, 150, true),
    side("right-four", 170, 150, false),
    node("times", TIMES, "*"),
    node("plus", PLUS, "+"),
    node("two", TWO, "2"),
    node("three", THREE, "3"),
    node("four", FOUR, "4"),
    {
      id: "formula",
      kind: "label",
      x: 24,
      y: 30,
      anchor: "start",
      mono: true,
      text: { t: "(3 + 4) * 2" },
    },
    {
      id: "last",
      kind: "label",
      x: TIMES.x + 34,
      y: TIMES.y + 5,
      size: 13,
      anchor: "start",
      text: { t: { text: "最後才算", tone: "active" } },
      opacity: 0,
    },
    ...walk("post", ROW[0], "後序走訪"),
    ...walk("pre", ROW[1], "前序走訪"),
    ...walk("in", ROW[2], "中序走訪"),
  ],
  beats: [
    {
      caption: "把 `(3 + 4) * 2` 畫成樹：最後才算的 `*` 在最上面。",
      changes: [
        { actor: "times", opacity: 1, scale: 1 },
        { actor: "last", opacity: 1 },
      ],
    },
    {
      caption: "`*` 的左邊是 `3 + 4` 那一棵，右邊是 2。",
      changes: [
        { actor: "to-plus", opacity: 1 },
        { actor: "left-plus", opacity: 1, at: "with" },
        { actor: "plus", opacity: 1, scale: 1 },
        { actor: "to-two", opacity: 1 },
        { actor: "right-two", opacity: 1, at: "with" },
        { actor: "two", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`+` 的左邊是 3，右邊是 4：運算子是節點，數字是它的子節點。",
      changes: [
        { actor: "to-three", opacity: 1 },
        { actor: "left-three", opacity: 1, at: "with" },
        { actor: "three", opacity: 1, scale: 1 },
        { actor: "to-four", opacity: 1 },
        { actor: "right-four", opacity: 1, at: "with" },
        { actor: "four", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "後序走訪：先走完左子樹 3、4、`+`，再走 2，最後才是 `*`。",
      changes: [
        { actor: "post-name", opacity: 1 },
        { actor: "three", tone: "ok", pulse: true },
        { actor: "post", text: { t: "3" }, at: "with" },
        { actor: "four", tone: "ok", pulse: true },
        { actor: "post", text: { t: "3 4" }, at: "with" },
        { actor: "plus", tone: "ok", pulse: true },
        { actor: "post", text: { t: "3 4 +" }, at: "with" },
        { actor: "two", tone: "ok", pulse: true },
        { actor: "post", text: { t: "3 4 + 2" }, at: "with" },
        { actor: "times", tone: "ok", pulse: true },
        { actor: "post", text: { t: "3 4 + 2 *" }, at: "with" },
      ],
    },
    {
      caption: "依序寫下來是 `3 4 + 2 *`，正是 CS 11 的後序運算式。",
      changes: [
        { actor: "post", text: { t: { text: "3 4 + 2 *", tone: "ok" } } },
        { actor: "post", pulse: true },
      ],
    },
    {
      caption: "同一棵樹用前序走訪是 `* + 3 4 2`。",
      changes: [
        { actor: "pre-name", opacity: 1 },
        { actor: "pre", text: { t: "* + 3 4 2" }, typing: true },
      ],
    },
    {
      caption: "用中序走訪是 `3 + 4 * 2`：括號不見了，意思也變了。",
      changes: [
        { actor: "in-name", opacity: 1 },
        { actor: "in", text: { t: "3 + 4 * 2" }, typing: true },
      ],
    },
  ],
};

export default scene;
