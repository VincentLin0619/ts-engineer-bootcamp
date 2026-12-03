// CS 21, 「遞迴的和型別：運算式樹與鏈結串列」: the tree of `(1 + 2) * -3`,
// grown one level at a time. Each node is one kind of `Expr`; the words on
// the arrows are the property names (`left`, `right`, `operand`).

import type { StoryScene } from "../types.ts";

const R = 26;

type Point = { x: number; y: number };

const MUL: Point = { x: 250, y: 50 };
const ADD: Point = { x: 160, y: 140 };
const NEG: Point = { x: 350, y: 140 };
const ONE: Point = { x: 80, y: 240 };
const TWO: Point = { x: 260, y: 240 };
const THREE: Point = { x: 350, y: 240 };

/** An arrow from the edge of one node to just before the edge of another. */
function edge(
  from: Point,
  to: Point,
): Pick<Point, "x" | "y"> & {
  dx: number;
  dy: number;
} {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const x = Math.round(from.x + ux * (R + 3));
  const y = Math.round(from.y + uy * (R + 3));
  return {
    x,
    y,
    dx: Math.round(to.x - ux * (R + 5) - x),
    dy: Math.round(to.y - uy * (R + 5) - y),
  };
}

const scene: StoryScene = {
  id: "cs21-expr-tree",
  title: "(1 + 2) * -3 的運算式樹",
  alt: "一棵樹：最上面是 mul，left 箭頭指向 add，right 箭頭指向 neg。add 的 left 是 num 1、right 是 num 2；neg 的 operand 是 num 3。最後三個 num 節點亮起。",
  floor: null,
  actors: [
    {
      id: "expr",
      kind: "label",
      x: 20,
      y: 30,
      size: 15,
      anchor: "start",
      mono: true,
      text: { t: "(1 + 2) * -3" },
    },
    {
      id: "mul",
      kind: "node",
      ...MUL,
      r: R,
      text: { t: "mul" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "to-add",
      kind: "arrow",
      ...edge(MUL, ADD),
      side: "left",
      text: { t: "left" },
      opacity: 0,
    },
    {
      id: "add",
      kind: "node",
      ...ADD,
      r: R,
      text: { t: "add" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "to-neg",
      kind: "arrow",
      ...edge(MUL, NEG),
      side: "right",
      text: { t: "right" },
      opacity: 0,
    },
    {
      id: "neg",
      kind: "node",
      ...NEG,
      r: R,
      text: { t: "neg" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "to-one",
      kind: "arrow",
      ...edge(ADD, ONE),
      side: "left",
      text: { t: "left" },
      opacity: 0,
    },
    {
      id: "one",
      kind: "node",
      ...ONE,
      r: R,
      text: { t: "num 1" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "to-two",
      kind: "arrow",
      ...edge(ADD, TWO),
      side: "right",
      text: { t: "right" },
      opacity: 0,
    },
    {
      id: "two",
      kind: "node",
      ...TWO,
      r: R,
      text: { t: "num 2" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "to-three",
      kind: "arrow",
      ...edge(NEG, THREE),
      side: "right",
      text: { t: "operand" },
      opacity: 0,
    },
    {
      id: "three",
      kind: "node",
      ...THREE,
      r: R,
      text: { t: "num 3" },
      opacity: 0,
      scale: 0.8,
    },
  ],
  beats: [
    {
      caption: "`(1 + 2) * -3` 最外層是乘法：樹根是 `mul`。",
      changes: [{ actor: "mul", opacity: 1, scale: 1, tone: "active" }],
    },
    {
      caption: "`mul` 的 `left` 是加法 `add`，也就是 `1 + 2`。",
      changes: [
        { actor: "mul", tone: "none" },
        { actor: "to-add", opacity: 1, at: "with" },
        { actor: "add", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "`mul` 的 `right` 是 `neg`：把 3 加上負號。",
      changes: [
        { actor: "add", tone: "none" },
        { actor: "to-neg", opacity: 1, at: "with" },
        { actor: "neg", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "`add` 的 `left` 是 `num 1`，`right` 是 `num 2`。",
      changes: [
        { actor: "neg", tone: "none" },
        { actor: "to-one", opacity: 1, at: "with" },
        { actor: "to-two", opacity: 1, at: "with" },
        { actor: "one", opacity: 1, scale: 1 },
        { actor: "two", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "`neg` 只有一個 `operand`：`num 3`。",
      changes: [
        { actor: "to-three", opacity: 1 },
        { actor: "three", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`num` 節點有三個：`countNumbers(example)` 印出 3。",
      changes: [
        { actor: "one", tone: "ok", pulse: true },
        { actor: "two", tone: "ok", pulse: true, at: 250 },
        { actor: "three", tone: "ok", pulse: true, at: 500 },
      ],
    },
  ],
};

export default scene;
