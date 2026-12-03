// CS 12, 「插入排序：像整理手上的牌」: the last two picks of the lesson's
// [4, 2, 5, 1, 3] example. The hand already holds 2 4 5. Picking up 1, every
// card to its left is bigger and moves right, so 1 goes all the way left;
// picking up 3, 5 and 4 move right and 2 is not bigger, so 3 goes after 2.

import type { StoryScene } from "../types.ts";

// Centre x of each place in the hand, left to right.
const SLOT = [120, 180, 240, 300, 360] as const;
const HAND_Y = 210;
// A card being placed is held just above the hand.
const HELD_Y = 140;
const TABLE_Y = 60;

const scene: StoryScene = {
  id: "cs12-insertion-sort",
  title: "插入排序：一張一張插進手上的牌",
  alt: "手上已經排好 2 4 5，桌上還有 1 和 3。拿起 1 放在最右邊，左邊的 5、4、2 都比它大，各往右挪一格，左邊沒牌了，1 插在最左邊。再拿起 3，5 和 4 往右挪，2 不比 3 大，3 插在 2 後面。牌都拿完了，排好 1 2 3 4 5。",
  floor: 250,
  actors: [
    {
      id: "hand",
      kind: "label",
      x: 66,
      y: HAND_Y,
      size: 15,
      text: { t: "手上" },
    },
    {
      id: "table",
      kind: "label",
      x: 250,
      y: TABLE_Y,
      size: 15,
      text: { t: "桌上" },
    },
    { id: "card-2", kind: "cell", x: SLOT[0], y: HAND_Y, text: { v: "2" } },
    { id: "card-4", kind: "cell", x: SLOT[1], y: HAND_Y, text: { v: "4" } },
    { id: "card-5", kind: "cell", x: SLOT[2], y: HAND_Y, text: { v: "5" } },
    { id: "card-1", kind: "cell", x: 300, y: TABLE_Y, text: { v: "1" } },
    { id: "card-3", kind: "cell", x: 356, y: TABLE_Y, text: { v: "3" } },
  ],
  beats: [
    {
      caption: "手上已經排好 `2 4 5`，拿起下一張 1，放在手上的最右邊。",
      changes: [
        { actor: "card-1", tone: "active" },
        { actor: "card-1", y: HELD_Y, dur: 600 },
      ],
    },
    {
      caption: "左邊那張 5 比 1 大：5 往右挪一格，再往左看一張。",
      changes: [
        { actor: "card-5", tone: "active" },
        { actor: "card-5", x: SLOT[3], dur: 500 },
        { actor: "card-1", x: SLOT[2], dur: 500, at: "with" },
        { actor: "card-5", tone: "none" },
      ],
    },
    {
      caption: "4 和 2 也都比 1 大，各往右挪一格。",
      changes: [
        { actor: "card-4", tone: "active" },
        { actor: "card-4", x: SLOT[2], dur: 500 },
        { actor: "card-1", x: SLOT[1], dur: 500, at: "with" },
        { actor: "card-4", tone: "none" },
        { actor: "card-2", tone: "active", at: "with" },
        { actor: "card-2", x: SLOT[1], dur: 500 },
        { actor: "card-1", x: SLOT[0], dur: 500, at: "with" },
        { actor: "card-2", tone: "none" },
      ],
    },
    {
      caption: "左邊沒牌了：把 1 插在這裡，手上是 `1 2 4 5`。",
      changes: [
        { actor: "card-1", y: HAND_Y, dur: 500 },
        { actor: "card-1", tone: "none" },
      ],
    },
    {
      caption: "還有牌：拿起 3，放在手上的最右邊。",
      changes: [
        { actor: "card-3", tone: "active" },
        { actor: "card-3", x: SLOT[4], y: HELD_Y, dur: 600 },
      ],
    },
    {
      caption: "5 和 4 都比 3 大，各往右挪一格。",
      changes: [
        { actor: "card-5", tone: "active" },
        { actor: "card-5", x: SLOT[4], dur: 500 },
        { actor: "card-3", x: SLOT[3], dur: 500, at: "with" },
        { actor: "card-5", tone: "none" },
        { actor: "card-4", tone: "active", at: "with" },
        { actor: "card-4", x: SLOT[3], dur: 500 },
        { actor: "card-3", x: SLOT[2], dur: 500, at: "with" },
        { actor: "card-4", tone: "none" },
      ],
    },
    {
      caption: "左邊那張 2 不比 3 大：把 3 插在這裡。",
      changes: [
        { actor: "card-2", pulse: true },
        { actor: "card-3", y: HAND_Y, dur: 500 },
        { actor: "card-3", tone: "none" },
      ],
    },
    {
      caption: "牌都拿完了：`1 2 3 4 5` 排好了。",
      changes: [
        { actor: "table", opacity: 0 },
        { actor: "card-1", tone: "ok", at: "with" },
        { actor: "card-2", tone: "ok", at: 100 },
        { actor: "card-3", tone: "ok", at: 200 },
        { actor: "card-4", tone: "ok", at: 300 },
        { actor: "card-5", tone: "ok", at: 400 },
      ],
    },
  ],
};

export default scene;
