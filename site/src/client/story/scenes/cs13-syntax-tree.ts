// CS 13, 「分析結構：parser 與語法樹」: the tree of `1 + 2 * 3`, grown in the
// order the recursive-descent parser builds it (the lesson's four steps):
// `1` first, then `2` and `3`, then the `*` node, then the `+` node on top.
// Then the tree is worked out from the bottom up: 2 × 3 = 6, 1 + 6 = 7.

import type { ActorSpec, StoryScene } from "../types.ts";

type Point = { x: number; y: number };

const NODE_R = 24;
const TOKEN_Y = 32;

// Token row: 1 + 2 * 3
const TOKENS = {
  one: { x: 170, y: TOKEN_Y },
  plus: { x: 210, y: TOKEN_Y },
  two: { x: 250, y: TOKEN_Y },
  times: { x: 290, y: TOKEN_Y },
  three: { x: 330, y: TOKEN_Y },
} as const;

// Where each node ends up in the tree.
const AT = {
  plus: { x: 220, y: 104 },
  one: { x: 130, y: 176 },
  times: { x: 310, y: 176 },
  two: { x: 230, y: 248 },
  three: { x: 390, y: 248 },
} as const;

const round = (value: number): number => Math.round(value * 10) / 10;

/**
 * A hidden arrow from one node's rim to another's, labelled 左邊 or 右邊.
 * The label sits on the outer side, so it stays clear of the slanted line.
 */
function edge(id: string, from: Point, to: Point, label: string): ActorSpec {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const gap = NODE_R + 3;
  const x = from.x + ux * gap;
  const y = from.y + uy * gap;
  return {
    id,
    kind: "arrow",
    x: round(x),
    y: round(y),
    dx: round(to.x - ux * gap - x),
    dy: round(to.y - uy * gap - y),
    side: to.x < from.x ? "left" : "right",
    text: { t: label },
    opacity: 0,
  };
}

/** A token pill in the row at the top. */
function token(id: string, at: Point, text: string): ActorSpec {
  return {
    id,
    kind: "pill",
    x: at.x,
    y: at.y,
    w: 30,
    tint: "muted",
    text: { t: text },
  };
}

/** A tree node that starts hidden on its token and moves into the tree. */
function node(id: string, from: Point, text: string, op: boolean): ActorSpec {
  return {
    id,
    kind: "node",
    x: from.x,
    y: from.y,
    tint: op ? "gold" : "pine",
    text: { t: text },
    opacity: 0,
    scale: 0.5,
  };
}

const into = (at: Point) => ({ ...at, scale: 1, opacity: 1, dur: 800 });

const scene: StoryScene = {
  id: "cs13-syntax-tree",
  title: "1 + 2 * 3 的語法樹",
  alt: "上面是一串 token：1、+、2、*、3。parser 先讀出 1，再讀出 2 和 3，組成 * 節點（左邊 2、右邊 3），最後組成最上面的 + 節點（左邊 1、右邊 *）。由下往上算：* 節點得到 6，+ 節點得到 7。乘法長在下面，所以先算。",
  floor: null,
  actors: [
    {
      id: "row-label",
      kind: "label",
      x: 148,
      y: TOKEN_Y,
      size: 13,
      anchor: "end",
      text: { t: "一串 token" },
    },
    token("tok-one", TOKENS.one, "1"),
    token("tok-plus", TOKENS.plus, "+"),
    token("tok-two", TOKENS.two, "2"),
    token("tok-times", TOKENS.times, "*"),
    token("tok-three", TOKENS.three, "3"),
    edge("plus-one", AT.plus, AT.one, "左邊"),
    edge("plus-times", AT.plus, AT.times, "右邊"),
    edge("times-two", AT.times, AT.two, "左邊"),
    edge("times-three", AT.times, AT.three, "右邊"),
    node("one", TOKENS.one, "1", false),
    node("plus", TOKENS.plus, "+", true),
    node("two", TOKENS.two, "2", false),
    node("times", TOKENS.times, "*", true),
    node("three", TOKENS.three, "3", false),
    {
      id: "six",
      kind: "pill",
      x: 364,
      y: AT.times.y,
      w: 40,
      tone: "ok",
      text: { t: "= 6" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "seven",
      kind: "pill",
      x: 274,
      y: AT.plus.y,
      w: 40,
      tone: "ok",
      text: { t: "= 7" },
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption:
        "parser 先讀到 `1`；下一個是 `+`，不是 `*` 或 `/`，這一項就是 `1`。",
      changes: [
        { actor: "tok-one", tone: "active" },
        { actor: "one", ...into(AT.one) },
        { actor: "tok-one", tone: "dim" },
      ],
    },
    {
      caption: "算式看到 `+`，先跳過它，再讀一個項。",
      changes: [{ actor: "tok-plus", tone: "active", pulse: true }],
    },
    {
      caption: "這一項讀到 `2`，看到 `*`，跳過它，再讀到 `3`。",
      changes: [
        { actor: "tok-two", tone: "dim" },
        { actor: "two", ...into(AT.two), at: "with" },
        { actor: "tok-times", tone: "active", pulse: true },
        { actor: "tok-three", tone: "dim" },
        { actor: "three", ...into(AT.three), at: "with" },
      ],
    },
    {
      caption: "`2` 和 `3` 組成 `2 * 3`：`*` 節點的左邊是 2，右邊是 3。",
      changes: [
        { actor: "tok-times", tone: "dim" },
        { actor: "times", ...into(AT.times), at: "with" },
        { actor: "times-two", opacity: 1 },
        { actor: "times-three", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "算式把 `1` 和 `2 * 3` 組成 `+` 節點：乘法長在加法下面。",
      changes: [
        { actor: "tok-plus", tone: "dim" },
        { actor: "plus", ...into(AT.plus), at: "with" },
        { actor: "plus-one", opacity: 1 },
        { actor: "plus-times", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "樹由下往上算：先算 `*` 那個節點，2 × 3 = 6。",
      changes: [
        { actor: "times", tone: "active", pulse: true },
        { actor: "six", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "再算最上面的 `+`：1 + 6 = 7。",
      changes: [
        { actor: "times", tone: "none" },
        { actor: "plus", tone: "active", pulse: true, at: "with" },
        { actor: "seven", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "「先乘除後加減」藏在樹的形狀裡：乘法長在下面，所以先算。",
      changes: [
        { actor: "plus", tone: "none" },
        { actor: "times", tone: "active", pulse: true, at: "with" },
        { actor: "times-two", tone: "active", at: "with" },
        { actor: "times-three", tone: "active", at: "with" },
      ],
    },
  ],
};

export default scene;
