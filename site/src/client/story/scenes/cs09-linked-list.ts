// CS 09, 「鏈結串列：每個人記著下一個人坐在哪裡」: head → 甲 → 乙 → 丙 → null.
// Each node is two cells, its value and its `next` (the note saying where
// the next friend sits); the nodes sit apart, as friends scattered around
// the cinema. The last beat walks the list the way the lesson's `while`
// loop does and prints 甲 乙 丙.

import type { StoryScene } from "../types.ts";

// Value cell centre of each node; its `next` cell sits 40 to the right.
const NODES = [
  { id: "a", value: "甲", x: 140, y: 56 },
  { id: "b", value: "乙", x: 262, y: 150 },
  { id: "c", value: "丙", x: 382, y: 56 },
] as const;

const scene: StoryScene = {
  id: "cs09-linked-list",
  title: "鏈結串列：順著紙條找下一個",
  alt: "head 指向第一個節點。每個節點是兩格：值和 next。甲的 next 指向乙，乙的 next 指向丙，丙的 next 是 null，表示沒有下一個了。最後從 head 開始順著 next 走一遍，印出甲、乙、丙。",
  floor: null,
  actors: [
    ...NODES.flatMap((node) => [
      {
        id: `${node.id}-val`,
        kind: "cell" as const,
        x: node.x,
        y: node.y,
        w: 40,
        text: { v: node.value },
        opacity: 0,
      },
      {
        id: `${node.id}-next`,
        kind: "cell" as const,
        x: node.x + 40,
        y: node.y,
        w: 40,
        text: { v: "•" },
        opacity: 0,
      },
    ]),
    {
      id: "head",
      kind: "pill",
      x: 48,
      y: 56,
      w: 64,
      text: { t: "head" },
      opacity: 0,
    },
    {
      id: "head-note",
      kind: "label",
      x: 50,
      y: 92,
      size: 13,
      text: { t: "記住第一個節點" },
      opacity: 0,
    },
    {
      id: "to-a",
      kind: "arrow",
      x: 84,
      y: 56,
      dx: 34,
      dy: 0,
      text: { t: "指向" },
      opacity: 0,
    },
    {
      id: "tag-val",
      kind: "label",
      x: 140,
      y: 22,
      size: 13,
      text: { t: "值" },
      opacity: 0,
    },
    {
      id: "tag-next",
      kind: "label",
      x: 180,
      y: 22,
      size: 13,
      text: { t: "next" },
      opacity: 0,
    },
    // Each `next` arrow starts at the dot in the node's `next` cell.
    { id: "a-b", kind: "arrow", x: 180, y: 56, dx: 70, dy: 66, opacity: 0 },
    { id: "b-c", kind: "arrow", x: 302, y: 150, dx: 70, dy: -66, opacity: 0 },
    { id: "c-null", kind: "arrow", x: 422, y: 56, dx: 0, dy: 96, opacity: 0 },
    {
      id: "null",
      kind: "pill",
      x: 422,
      y: 170,
      w: 60,
      tint: "muted",
      text: { t: "null" },
      opacity: 0,
    },
    {
      id: "null-note",
      kind: "label",
      x: 422,
      y: 204,
      size: 13,
      text: { t: "沒有下一個了" },
      opacity: 0,
    },
    {
      id: "printed",
      kind: "label",
      x: 262,
      y: 236,
      size: 15,
      text: { t: "" },
    },
  ],
  beats: [
    {
      caption: "`head` 記住第一個節點。節點裝兩樣東西：值，和 `next`。",
      changes: [
        { actor: "head", opacity: 1 },
        { actor: "head-note", opacity: 1, at: "with" },
        { actor: "to-a", opacity: 1 },
        { actor: "a-val", opacity: 1 },
        { actor: "a-next", opacity: 1, at: "with" },
        { actor: "tag-val", opacity: 1, at: 1100 },
        { actor: "tag-next", opacity: 1, at: 1300 },
      ],
    },
    {
      caption: "甲的 `next` 記著下一個節點在哪裡：值是乙的那一個。",
      changes: [
        { actor: "a-next", pulse: true },
        { actor: "a-b", opacity: 1 },
        { actor: "b-val", opacity: 1 },
        { actor: "b-next", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "乙的 `next` 指向丙。節點散在各處，靠 `next` 串起來。",
      changes: [
        { actor: "b-next", pulse: true },
        { actor: "b-c", opacity: 1 },
        { actor: "c-val", opacity: 1 },
        { actor: "c-next", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "丙是最後一個：它的 `next` 是 `null`，沒有下一個了。",
      changes: [
        { actor: "c-next", pulse: true },
        { actor: "c-null", opacity: 1 },
        { actor: "null", opacity: 1 },
        { actor: "null-note", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "從 `head` 開始順著 `next` 一個一個走，印出值；走到 `null` 就結束。",
      focus: ["a-val", "c-next"],
      changes: [
        { actor: "a-val", tone: "active" },
        { actor: "printed", text: { t: "印出：甲" }, at: "with" },
        { actor: "a-val", tone: "none", at: 700 },
        { actor: "b-val", tone: "active", at: "with" },
        { actor: "printed", text: { t: "印出：甲 乙" }, at: "with" },
        { actor: "b-val", tone: "none", at: 1400 },
        { actor: "c-val", tone: "active", at: "with" },
        { actor: "printed", text: { t: "印出：甲 乙 丙" }, at: "with" },
        { actor: "c-val", tone: "none", at: 2100 },
        { actor: "null", tone: "active", at: "with" },
      ],
    },
  ],
};

export default scene;
