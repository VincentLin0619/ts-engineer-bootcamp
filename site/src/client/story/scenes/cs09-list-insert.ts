// CS 09, 「鏈結串列的代價」: putting a new friend between 乙 and 丙 by
// rewriting two notes. Step 1: the new node's `next` gets 丙's seat.
// Step 2: 乙's `next` is rewritten to the new node. The order matters:
// rewriting 乙 first would lose 丙.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "cs09-list-insert",
  title: "在乙後面插入：改兩張紙條",
  alt: "上面是乙和丙兩個節點，乙的 next 指向丙。新朋友坐在下面的空位。第 1 步，新朋友的 next 指向丙；第 2 步，乙的 next 改成指向新朋友，原本指向丙的箭頭消失。最後變成乙 → 新 → 丙。",
  floor: null,
  actors: [
    {
      id: "phase",
      kind: "pill",
      x: 240,
      y: 28,
      w: 96,
      tint: "muted",
      text: { t: "插入前" },
      opacity: 0,
    },
    { id: "b-val", kind: "cell", x: 100, y: 100, w: 40, text: { v: "乙" } },
    { id: "b-next", kind: "cell", x: 140, y: 100, w: 40, text: { v: "•" } },
    { id: "c-val", kind: "cell", x: 340, y: 100, w: 40, text: { v: "丙" } },
    { id: "c-next", kind: "cell", x: 380, y: 100, w: 40 },
    { id: "b-c", kind: "arrow", x: 140, y: 100, dx: 178, dy: 0 },
    {
      id: "n-val",
      kind: "cell",
      x: 220,
      y: 210,
      w: 40,
      tint: "gold",
      text: { v: "新" },
      opacity: 0,
    },
    {
      id: "n-next",
      kind: "cell",
      x: 260,
      y: 210,
      w: 40,
      tint: "gold",
      text: { v: "•" },
      opacity: 0,
    },
    // Step 1: the new node's note points at 丙.
    {
      id: "n-c",
      kind: "arrow",
      x: 260,
      y: 210,
      dx: 74,
      dy: -83,
      opacity: 0,
    },
    // Step 2: 乙's note is rewritten to point at the new node.
    {
      id: "b-n",
      kind: "arrow",
      x: 140,
      y: 100,
      dx: 72,
      dy: 85,
      opacity: 0,
    },
    {
      id: "after",
      kind: "label",
      x: 240,
      y: 272,
      size: 15,
      mono: true,
      text: { t: { text: "乙 → 新 → 丙", tone: "ok" } },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "插入前：乙的紙條寫著丙的座位，乙 → 丙。",
      changes: [
        { actor: "phase", opacity: 1 },
        { actor: "b-c", tone: "active" },
        { actor: "b-next", pulse: true, at: "with" },
      ],
    },
    {
      caption: "新朋友隨便找個空位坐下，要排在乙和丙中間。",
      changes: [
        { actor: "b-c", tone: "none" },
        { actor: "n-val", opacity: 1, at: "with" },
        { actor: "n-next", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "第 1 步：新朋友的紙條，先寫上丙的座位。",
      changes: [
        { actor: "phase", text: { t: "第 1 步" } },
        { actor: "n-c", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "第 2 步：乙的紙條改寫成新朋友的座位。順序反了，丙就沒人記得。",
      changes: [
        { actor: "phase", text: { t: "第 2 步" } },
        { actor: "n-c", tone: "none", at: "with" },
        { actor: "b-c", opacity: 0 },
        { actor: "b-n", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "完成：乙 → 新 → 丙。不管串列多長，都只改兩張紙條：O(1)。",
      changes: [
        { actor: "phase", text: { t: "插入後" } },
        { actor: "b-n", tone: "none", at: "with" },
        { actor: "after", opacity: 1 },
      ],
    },
  ],
};

export default scene;
