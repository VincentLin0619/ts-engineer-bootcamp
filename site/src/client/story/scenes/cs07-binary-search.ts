// CS 07, 「O(log n)，對數時間」: binary search on a shelf whose books are
// already sorted by title. Look at the middle book of the range, drop the
// half that cannot hold the book, repeat while the range still has books.
// The first search finds C (one half dropped each way); the second looks
// for H, which is not on the shelf, until the range is empty.

import type { ActorSpec, Change, StoryScene } from "../types.ts";

const TITLES = ["A", "B", "C", "D", "E", "F", "G"] as const;
// Centre x of each book on the shelf, and the shelf's height.
const BOOK_X = TITLES.map((_, index) => 132 + index * 46);
const SHELF_Y = 206;
const BOOKS = TITLES.map((_, index) => `b${index}`);

const books: ActorSpec[] = TITLES.map((title, index) => ({
  id: `b${index}`,
  kind: "cell",
  x: BOOK_X[index] ?? 0,
  y: SHELF_Y,
  w: 42,
  tint: "gold",
  text: { v: title },
  opacity: 0,
}));

/** Every book from `from` to `to` (inclusive) fades: no longer in range. */
function drop(from: number, to: number, at: number): Change[] {
  return BOOKS.slice(from, to + 1).map((actor, index) => ({
    actor,
    tone: "dim",
    text: { i: "" },
    at: at + index * 90,
    dur: 220,
  }));
}

const scene: StoryScene = {
  id: "cs07-binary-search",
  title: "在排好的書架上找書",
  alt: "書架上有 7 本照書名排好的書 A 到 G。找 C：看中間的 D，C 在前面，丟掉後半；再看中間的 B，C 在後面，丟掉前半；剩下 C，找到了。再找 H：每次都在後面，一直丟掉前半，最後範圍裡沒有書，書架上沒有這本書。",
  actors: [
    { id: "you", kind: "person", x: 44, y: 226, text: { label: "你" } },
    {
      id: "say",
      kind: "bubble",
      x: 112,
      y: 128,
      w: 150,
      text: { t: "要找 C" },
      opacity: 0,
      scale: 0.6,
    },
    ...books,
    {
      id: "range",
      kind: "label",
      x: 270,
      y: 140,
      size: 14,
      text: { t: "範圍：A～G，整排書架" },
      opacity: 0,
    },
    {
      id: "found",
      kind: "badge",
      glyph: "check",
      x: BOOK_X[2] ?? 0,
      y: 166,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "書已經照書名排好，就像字典；一開始的範圍是整排書架。",
      changes: [
        ...BOOKS.map((actor, index): Change => ({
          actor,
          opacity: 1,
          at: index * 120,
        })),
        { actor: "range", opacity: 1 },
      ],
    },
    {
      caption: "開始找 C：看範圍正中間那一本 D，比一比書名，是要找的書嗎？",
      changes: [
        { actor: "say", opacity: 1, scale: 1 },
        {
          actor: "b3",
          tone: "active",
          text: { i: "中間" },
        },
        { actor: "b3", pulse: true },
      ],
    },
    {
      caption: "不是，C 在 D 前面：丟掉後半，範圍剩下前半 A～C。",
      changes: [
        ...drop(3, 6, 0),
        { actor: "range", text: { t: "範圍：A～C" }, at: 500 },
      ],
    },
    {
      caption: "範圍裡還有書，就再看新範圍正中間那一本 B，比一比書名。",
      changes: [
        { actor: "range", pulse: true },
        { actor: "b1", tone: "active", text: { i: "中間" } },
        { actor: "b1", pulse: true },
      ],
    },
    {
      caption: "C 在 B 後面：丟掉前半，範圍剩下後半，只剩 C。",
      changes: [
        ...drop(0, 1, 0),
        { actor: "range", text: { t: "範圍：C" }, at: 300 },
      ],
    },
    {
      caption: "範圍裡還有書，看正中間那一本：就是 C，找到了！",
      changes: [
        { actor: "b2", tone: "ok", text: { i: "中間" } },
        { actor: "found", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "換找書架上沒有的 H：H 每次都在後面，一直丟掉前半。",
      focus: [...BOOKS, "range"],
      changes: [
        { actor: "found", opacity: 0, scale: 0.6 },
        ...BOOKS.map((actor): Change => ({
          actor,
          tone: "none",
          text: { i: "" },
          at: "with",
        })),
        { actor: "say", text: { t: "要找 H" }, at: "with" },
        { actor: "range", text: { t: "範圍：A～G，整排書架" }, at: "with" },
        ...drop(0, 3, 700),
        { actor: "range", text: { t: "範圍：E～G" }, at: 1100 },
        ...drop(4, 5, 1700),
        { actor: "range", text: { t: "範圍：G" }, at: 2000 },
      ],
    },
    {
      caption: "最後一本 G 也不是：範圍裡沒有書了，書架上沒有這本書。",
      focus: ["say", "range"],
      changes: [
        { actor: "b6", tone: "active", text: { i: "中間" } },
        { actor: "b6", tone: "dim", text: { i: "" }, at: 900 },
        { actor: "range", text: { t: "範圍：沒有書了" }, at: "with" },
        { actor: "say", text: { t: "書架上沒有這本書" } },
      ],
    },
  ],
};

export default scene;
