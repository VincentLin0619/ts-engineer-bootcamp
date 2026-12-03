// CS 01, 「位元越多，能表示的東西越多」: every extra bit doubles the number
// of combinations. Rows of bit cells grow from 1 to 2, 3 and finally 8 bits;
// each row cycles through its combinations and ends on the last one, and the
// label under it counts them: 2, 4, 8, then 2⁸ = 256.

import type { Change, StoryScene } from "../types.ts";

const ROW_TOP = 88;
const ROW_BYTE = 220;
// Centres of the eight cells of the last row.
const BYTE_X = [107, 145, 183, 221, 259, 297, 335, 373] as const;

/** Show the combinations one after another, `gap` ms apart. */
function cycle(ids: string[], combos: string[], start: number): Change[] {
  const changes: Change[] = [];
  combos.forEach((combo, step) => {
    ids.forEach((id, index) => {
      changes.push({
        actor: id,
        text: { v: combo[index] ?? "" },
        at: index === 0 ? start + step * 320 : "with",
      });
    });
  });
  return changes;
}

const scene: StoryScene = {
  id: "cs01-bits-double",
  title: "每多一個位元，組合數乘以 2",
  alt: "上排是 1 個、2 個、3 個位元的格子，中間用標著「×2」的箭頭連起來，下面分別寫著 2 種、4 種（00、01、10、11）、8 種；再往下一條標著「再多 5 個位元」的箭頭，指到一排 8 個位元的格子，寫著 2⁸ = 256 種。",
  floor: null,
  actors: [
    { id: "a1", kind: "cell", x: 56, y: ROW_TOP, w: 34, text: { v: "0" } },
    {
      id: "a-count",
      kind: "label",
      x: 56,
      y: 136,
      size: 14,
      text: { t: "2 種：0、1" },
      opacity: 0,
    },
    {
      id: "ab",
      kind: "arrow",
      x: 82,
      y: ROW_TOP,
      dx: 64,
      dy: 0,
      text: { t: "×2" },
      opacity: 0,
    },
    {
      id: "b1",
      kind: "cell",
      x: 168,
      y: ROW_TOP,
      w: 34,
      text: { v: "0" },
      opacity: 0,
    },
    {
      id: "b2",
      kind: "cell",
      x: 206,
      y: ROW_TOP,
      w: 34,
      text: { v: "0" },
      opacity: 0,
    },
    {
      id: "b-count",
      kind: "label",
      x: 187,
      y: 136,
      size: 14,
      text: { t: "4 種：00" },
      opacity: 0,
    },
    {
      id: "bc",
      kind: "arrow",
      x: 230,
      y: ROW_TOP,
      dx: 64,
      dy: 0,
      text: { t: "×2" },
      opacity: 0,
    },
    ...[316, 354, 392].map((x, index): StoryScene["actors"][number] => ({
      id: `c${index + 1}`,
      kind: "cell",
      x,
      y: ROW_TOP,
      w: 34,
      text: { v: "0" },
      opacity: 0,
    })),
    {
      id: "c-count",
      kind: "label",
      x: 354,
      y: 136,
      size: 14,
      text: { t: "8 種" },
      opacity: 0,
    },
    {
      id: "cd",
      kind: "arrow",
      x: 354,
      y: 150,
      dx: 0,
      dy: 42,
      text: { t: "再多 5 個位元" },
      opacity: 0,
    },
    ...BYTE_X.map((x, index): StoryScene["actors"][number] => ({
      id: `d${index + 1}`,
      kind: "cell",
      x,
      y: ROW_BYTE,
      w: 34,
      text: { v: "1" },
      opacity: 0,
      scale: 0.8,
    })),
    {
      id: "d-count",
      kind: "label",
      x: 240,
      y: 268,
      size: 15,
      text: { t: "8 個位元：2⁸ = 256 種" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "1 個位元只有 2 種可能：0 或 1。",
      changes: [
        { actor: "a1", text: { v: "1" }, at: 300 },
        { actor: "a1", pulse: true },
        { actor: "a-count", opacity: 1 },
      ],
    },
    {
      caption:
        "多一個位元，把排法全部列出來：`00`、`01`、`10`、`11`，共 4 種。",
      changes: [
        { actor: "ab", opacity: 1 },
        { actor: "b1", opacity: 1 },
        { actor: "b2", opacity: 1, at: "with" },
        { actor: "b-count", opacity: 1, at: "with" },
        ...cycle(["b1", "b2"], ["01", "10", "11"], 900),
        { actor: "b-count", text: { t: "4 種：00、01" }, at: 900 },
        { actor: "b-count", text: { t: "4 種：00、01、10" }, at: 1220 },
        { actor: "b-count", text: { t: "4 種：00、01、10、11" }, at: 1540 },
      ],
    },
    {
      caption: "再多一個位元，組合數又乘以 2：3 個位元有 8 種。",
      changes: [
        { actor: "bc", opacity: 1 },
        { actor: "c1", opacity: 1 },
        { actor: "c2", opacity: 1, at: "with" },
        { actor: "c3", opacity: 1, at: "with" },
        ...cycle(
          ["c1", "c2", "c3"],
          ["001", "010", "011", "100", "101", "110", "111"],
          900,
        ),
        { actor: "c-count", opacity: 1, at: 3200 },
      ],
    },
    {
      caption: "再多五個位元，一共 8 個位元：2⁸ = 256 種。",
      changes: [
        { actor: "cd", opacity: 1 },
        ...BYTE_X.map((_, index): Change => ({
          actor: `d${index + 1}`,
          opacity: 1,
          scale: 1,
          dur: 240,
          at: 400 + index * 110,
        })),
        { actor: "d-count", opacity: 1, at: 1500 },
      ],
    },
    {
      caption: "規則是：每多一個位元，組合數就乘以 2，n 個位元有 2ⁿ 種。",
      changes: [
        { actor: "ab", tone: "active", pulse: true },
        { actor: "bc", tone: "active", pulse: true, at: 300 },
        { actor: "cd", tone: "active", pulse: true, at: 600 },
        {
          actor: "d-count",
          text: { t: { text: "8 個位元：2⁸ = 256 種", tone: "ok" } },
          at: 1100,
        },
      ],
    },
  ],
};

export default scene;
