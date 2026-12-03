// CS 19, 「B-tree：又矮又胖的樹」: the lesson's small B-tree (1 to 3 keys per
// node) grows level by level, then the two searches from the lesson: 25 is
// found in `20, 25`, 42 is missing from `45, 50`; both look at 3 nodes.
// The range of keys each leaf holds is written under it.

import type { StoryScene } from "../types.ts";

const TOP = 36;
const MID = 126;
const LEAF = 226;

const scene: StoryScene = {
  id: "cs19-btree-search",
  title: "在 B-tree 裡找 key",
  alt: "一棵三層的 B-tree：最上面是 40，第二層是 15, 30 和 60, 80，最下面一層是 5, 10、20, 25、33, 35、45, 50、65, 70, 75、85, 90。找 25 時從 40 往左，再走 15 和 30 中間，在 20, 25 裡找到；找 42 時從 40 往右，再走 60 左邊，45, 50 裡沒有，找不到。兩次都只看了 3 個節點。",
  floor: null,
  actors: [
    { id: "root", kind: "cell", x: 232, y: TOP, text: { v: "40" } },
    {
      id: "seek",
      kind: "pill",
      x: 150,
      y: TOP,
      w: 64,
      tint: "iris",
      text: { t: "找 25" },
      opacity: 0,
    },
    {
      id: "a-root-l",
      kind: "arrow",
      x: 214,
      y: 60,
      dx: -86,
      dy: 42,
      opacity: 0,
    },
    {
      id: "a-root-m",
      kind: "arrow",
      x: 250,
      y: 60,
      dx: 86,
      dy: 42,
      opacity: 0,
    },
    // The labels of the two slanted arrows, set clear of their lines.
    {
      id: "lab-l",
      kind: "label",
      x: 160,
      y: 70,
      size: 13,
      anchor: "end",
      text: { t: "< 40" },
      opacity: 0,
    },
    {
      id: "lab-m",
      kind: "label",
      x: 304,
      y: 70,
      size: 13,
      anchor: "start",
      text: { t: "> 40" },
      opacity: 0,
    },
    {
      id: "n-l",
      kind: "cell",
      x: 110,
      y: MID,
      w: 70,
      text: { v: "15, 30" },
      opacity: 0,
    },
    {
      id: "n-m",
      kind: "cell",
      x: 354,
      y: MID,
      w: 70,
      text: { v: "60, 80" },
      opacity: 0,
    },
    // Paths from 15, 30 down to its three leaves.
    {
      id: "a-l1",
      kind: "arrow",
      x: 86,
      y: 150,
      dx: -42,
      dy: 52,
      opacity: 0,
    },
    { id: "a-l2", kind: "arrow", x: 110, y: 150, dx: 0, dy: 52, opacity: 0 },
    { id: "a-l3", kind: "arrow", x: 134, y: 150, dx: 44, dy: 52, opacity: 0 },
    // Paths from 60, 80 down to its three leaves.
    {
      id: "a-m1",
      kind: "arrow",
      x: 330,
      y: 150,
      dx: -68,
      dy: 52,
      opacity: 0,
    },
    { id: "a-m2", kind: "arrow", x: 354, y: 150, dx: 0, dy: 52, opacity: 0 },
    { id: "a-m3", kind: "arrow", x: 378, y: 150, dx: 65, dy: 52, opacity: 0 },
    {
      id: "l1",
      kind: "cell",
      x: 38,
      y: LEAF,
      w: 58,
      text: { v: "5, 10", i: "< 15" },
      opacity: 0,
    },
    {
      id: "l2",
      kind: "cell",
      x: 110,
      y: LEAF,
      w: 64,
      text: { v: "20, 25", i: "15–30" },
      opacity: 0,
    },
    {
      id: "l3",
      kind: "cell",
      x: 184,
      y: LEAF,
      w: 64,
      text: { v: "33, 35", i: "> 30" },
      opacity: 0,
    },
    {
      id: "m1",
      kind: "cell",
      x: 262,
      y: LEAF,
      w: 64,
      text: { v: "45, 50", i: "< 60" },
      opacity: 0,
    },
    {
      id: "m2",
      kind: "cell",
      x: 354,
      y: LEAF,
      w: 98,
      text: { v: "65, 70, 75", i: "60–80" },
      opacity: 0,
    },
    {
      id: "m3",
      kind: "cell",
      x: 443,
      y: LEAF,
      w: 64,
      text: { v: "85, 90", i: "> 80" },
      opacity: 0,
    },
    {
      id: "found",
      kind: "badge",
      glyph: "check",
      x: 142,
      y: 205,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "missing",
      kind: "badge",
      glyph: "cross",
      x: 232,
      y: 205,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "最上面的節點放著 `40`：比 40 小的往左走，比 40 大的往右走。",
      changes: [
        { actor: "a-root-l", opacity: 1 },
        { actor: "a-root-m", opacity: 1, at: "with" },
        { actor: "lab-l", opacity: 1, at: "with" },
        { actor: "lab-m", opacity: 1, at: "with" },
        { actor: "n-l", opacity: 1 },
        { actor: "n-m", opacity: 1, at: "with" },
      ],
    },
    {
      caption:
        "`15, 30` 兩個 key 分出三條路：比 15 小、15 到 30 之間、比 30 大。",
      changes: [
        { actor: "a-l1", opacity: 1 },
        { actor: "a-l2", opacity: 1, at: "with" },
        { actor: "a-l3", opacity: 1, at: "with" },
        { actor: "l1", opacity: 1 },
        { actor: "l2", opacity: 1, at: "with" },
        { actor: "l3", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`60, 80` 也分出三條路。最下面一層的葉節點，全都在同一層。",
      changes: [
        { actor: "a-m1", opacity: 1 },
        { actor: "a-m2", opacity: 1, at: "with" },
        { actor: "a-m3", opacity: 1, at: "with" },
        { actor: "m1", opacity: 1 },
        { actor: "m2", opacity: 1, at: "with" },
        { actor: "m3", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "找 25：40 比 25 大，往左走。",
      changes: [
        { actor: "seek", opacity: 1 },
        { actor: "root", tone: "active", pulse: true },
        { actor: "a-root-l", tone: "active" },
        { actor: "n-l", tone: "active", pulse: true },
      ],
    },
    {
      caption: "15 比 25 小、30 比 25 大，走中間；在 `20, 25` 裡找到了。",
      changes: [
        { actor: "a-l2", tone: "active" },
        { actor: "l2", tone: "ok", pulse: true },
        { actor: "found", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "找 42：40 比 42 小，往右；60 比 42 大，走最左邊。",
      changes: [
        { actor: "found", opacity: 0, scale: 0.6 },
        { actor: "a-root-l", tone: "none", at: "with" },
        { actor: "n-l", tone: "none", at: "with" },
        { actor: "a-l2", tone: "none", at: "with" },
        { actor: "l2", tone: "none", at: "with" },
        { actor: "seek", text: { t: "找 42" } },
        { actor: "root", pulse: true },
        { actor: "a-root-m", tone: "active" },
        { actor: "n-m", tone: "active", pulse: true },
        { actor: "a-m1", tone: "active" },
        { actor: "m1", tone: "active" },
      ],
    },
    {
      caption: "`45, 50` 裡沒有，也沒有下一層了：找不到。一樣只看了 3 個節點。",
      changes: [
        { actor: "m1", tone: "error", pulse: true },
        { actor: "missing", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
