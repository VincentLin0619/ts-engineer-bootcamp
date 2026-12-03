// CS 13, 「分析結構：parser 與語法樹」: the tree of `(1 + 2) * 3`, grown in
// the order the parser builds it. The factor rule meets `(` and reads a whole
// expression inside: `1`, `2`, then the `+` node; after `)` comes `*` and
// `3`, and the `*` node goes on top. Worked out from the bottom up
// (1 + 2 = 3, 3 × 3 = 9); the brackets never reach the tree.

import type { ActorSpec, StoryScene } from "../types.ts";

type Point = { x: number; y: number };

const NODE_R = 24;
const TOKEN_Y = 32;

// Token row: ( 1 + 2 ) * 3
const TOKENS = {
  open: { x: 130, y: TOKEN_Y },
  one: { x: 168, y: TOKEN_Y },
  plus: { x: 206, y: TOKEN_Y },
  two: { x: 244, y: TOKEN_Y },
  close: { x: 282, y: TOKEN_Y },
  times: { x: 320, y: TOKEN_Y },
  three: { x: 358, y: TOKEN_Y },
} as const;

// Where each node ends up in the tree.
const AT = {
  times: { x: 260, y: 104 },
  plus: { x: 170, y: 176 },
  three: { x: 350, y: 176 },
  one: { x: 90, y: 248 },
  two: { x: 250, y: 248 },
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
  id: "cs13-syntax-tree-parens",
  title: "(1 + 2) * 3 的語法樹",
  alt: "上面是一串 token：(、1、+、2、)、*、3。parser 讀到左括號，先把括號裡的算式讀完：1 和 2 組成 + 節點；讀到右括號後，再讀 * 和 3，組成最上面的 * 節點（左邊 +、右邊 3）。由下往上算：+ 節點得到 3，* 節點得到 9。最後兩個括號消失，樹裡沒有括號。",
  floor: null,
  actors: [
    {
      id: "row-label",
      kind: "label",
      x: 102,
      y: TOKEN_Y,
      size: 13,
      anchor: "end",
      text: { t: "一串 token" },
    },
    token("tok-open", TOKENS.open, "("),
    token("tok-one", TOKENS.one, "1"),
    token("tok-plus", TOKENS.plus, "+"),
    token("tok-two", TOKENS.two, "2"),
    token("tok-close", TOKENS.close, ")"),
    token("tok-times", TOKENS.times, "*"),
    token("tok-three", TOKENS.three, "3"),
    edge("times-plus", AT.times, AT.plus, "左邊"),
    edge("times-three", AT.times, AT.three, "右邊"),
    edge("plus-one", AT.plus, AT.one, "左邊"),
    edge("plus-two", AT.plus, AT.two, "右邊"),
    node("times", TOKENS.times, "*", true),
    node("plus", TOKENS.plus, "+", true),
    node("three", TOKENS.three, "3", false),
    node("one", TOKENS.one, "1", false),
    node("two", TOKENS.two, "2", false),
    {
      id: "three-sum",
      kind: "pill",
      x: 118,
      y: AT.plus.y,
      w: 40,
      tone: "ok",
      text: { t: "= 3" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "nine",
      kind: "pill",
      x: 314,
      y: AT.times.y,
      w: 40,
      tone: "ok",
      text: { t: "= 9" },
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "因子讀到 `(`：括號裡又是一個完整的算式，要先把它讀完。",
      changes: [{ actor: "tok-open", tone: "active", pulse: true }],
    },
    {
      caption: "括號裡先讀到 `1`，跳過 `+`，再讀到 `2`。",
      changes: [
        { actor: "tok-one", tone: "dim" },
        { actor: "one", ...into(AT.one), at: "with" },
        { actor: "tok-plus", tone: "active", pulse: true },
        { actor: "tok-two", tone: "dim" },
        { actor: "two", ...into(AT.two), at: "with" },
      ],
    },
    {
      caption: "`1` 和 `2` 組成 `+` 節點；讀到 `)`，括號裡的算式就讀完了。",
      changes: [
        { actor: "tok-plus", tone: "dim" },
        { actor: "plus", ...into(AT.plus), at: "with" },
        { actor: "plus-one", opacity: 1 },
        { actor: "plus-two", opacity: 1, at: "with" },
        { actor: "tok-close", tone: "active", pulse: true },
      ],
    },
    {
      caption: "接著看到 `*`，再讀到 `3`，組成最上面的 `*` 節點。",
      changes: [
        { actor: "tok-open", tone: "dim" },
        { actor: "tok-close", tone: "dim", at: "with" },
        { actor: "tok-times", tone: "active", pulse: true, at: "with" },
        { actor: "tok-three", tone: "dim" },
        { actor: "three", ...into(AT.three), at: "with" },
        { actor: "tok-times", tone: "dim" },
        { actor: "times", ...into(AT.times), at: "with" },
        { actor: "times-plus", opacity: 1 },
        { actor: "times-three", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "這次加法在下面，所以先算 1 + 2 = 3。",
      changes: [
        { actor: "plus", tone: "active", pulse: true },
        { actor: "three-sum", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "再算上面的 `*`：3 × 3 = 9。",
      changes: [
        { actor: "plus", tone: "none" },
        { actor: "times", tone: "active", pulse: true, at: "with" },
        { actor: "nine", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "樹裡沒有括號：它決定好樹的形狀就功成身退，這就是「抽象」。",
      changes: [
        { actor: "times", tone: "none" },
        { actor: "tok-open", opacity: 0, scale: 0.6, at: "with" },
        { actor: "tok-close", opacity: 0, scale: 0.6, at: "with" },
      ],
    },
  ],
};

export default scene;
