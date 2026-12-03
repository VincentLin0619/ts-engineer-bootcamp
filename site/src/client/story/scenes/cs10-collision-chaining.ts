// CS 10, 「碰撞：兩個 key 算出同一格」: separate chaining in a 10-bucket
// table. "cat", "act" and "eggs" all land in bucket 2 and line up in that
// bucket's small array; "dog" goes to bucket 4 and "milk" to bucket 9.
// Looking up "act" works out bucket 2 first, then compares the keys there
// one by one: "cat" is not it, "act" is.

import type { StoryScene } from "../types.ts";

const ROW_Y = 60;
// Centre x of bucket `index`; a bucket's keys hang below it.
const bucketX = (index: number): number => 27 + index * 46;
// Centre y of the `place`-th key in a bucket's small array.
const keyY = (place: number): number => 118 + place * 46;

const scene: StoryScene = {
  id: "cs10-collision-chaining",
  title: "碰撞了，就排在同一格",
  alt: "上面是 10 格的櫃子，格子編號 0 到 9。cat、act、eggs 都算出第 2 格，排成第 2 格下面的一個小陣列；dog 在第 4 格，milk 在第 9 格。找 act 時先算出第 2 格，再在那一格裡比對：cat 不是，act 是，找到 act。",
  floor: null,
  actors: [
    {
      id: "title",
      kind: "label",
      x: 240,
      y: 20,
      size: 13,
      text: { t: "10 格的櫃子" },
    },
    ...Array.from({ length: 10 }, (_, index) => ({
      id: `b${index}`,
      kind: "cell" as const,
      x: bucketX(index),
      y: ROW_Y,
      w: 44,
      tint: "muted" as const,
      text: { v: { text: String(index), tone: "dim" as const } },
    })),
    ...[
      { id: "cat", bucket: 2, place: 0 },
      { id: "act", bucket: 2, place: 1 },
      { id: "eggs", bucket: 2, place: 2 },
      { id: "dog", bucket: 4, place: 0 },
      { id: "milk", bucket: 9, place: 0 },
    ].map((key) => ({
      id: key.id,
      kind: "cell" as const,
      x: bucketX(key.bucket),
      y: keyY(key.place),
      w: 44,
      tint: "gold" as const,
      text: { v: key.id },
      opacity: 0,
    })),
    {
      id: "query",
      kind: "pill",
      x: 262,
      y: 214,
      w: 124,
      tint: "foam",
      text: { t: "找 act" },
      opacity: 0,
    },
    {
      id: "miss",
      kind: "badge",
      glyph: "cross",
      x: 160,
      y: keyY(0),
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "hit",
      kind: "badge",
      glyph: "check",
      x: 160,
      y: keyY(1),
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "`cat` 的編號加起來是 312，算出第 2 格，放進第 2 格。",
      changes: [
        { actor: "b2", pulse: true },
        { actor: "cat", opacity: 1 },
      ],
    },
    {
      caption: "`act`、`eggs` 也算出第 2 格：碰撞了，就排在這一格的小陣列裡。",
      changes: [
        { actor: "b2", pulse: true },
        { actor: "act", opacity: 1, tone: "active", at: "with" },
        { actor: "eggs", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "其他 key 各放各的：`dog` 在第 4 格，`milk` 在第 9 格。",
      focus: ["dog", "milk"],
      changes: [
        { actor: "act", tone: "none" },
        { actor: "eggs", tone: "none", at: "with" },
        { actor: "dog", opacity: 1, at: "with" },
        { actor: "milk", opacity: 1 },
      ],
    },
    {
      caption: "找 `act`：先算出第 2 格。",
      changes: [
        { actor: "query", opacity: 1 },
        { actor: "query", text: { t: "找 act：第 2 格" }, typing: true },
        // The bucket number is drawn faint; lit up, it has to be readable.
        { actor: "b2", tone: "active", text: { v: "2" }, at: "with" },
      ],
    },
    {
      caption: "再在第 2 格裡一個一個比對 key：`cat` 不是。",
      changes: [
        { actor: "cat", tone: "active" },
        { actor: "cat", tone: "dim", at: 900 },
        { actor: "miss", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "下一個比對到了：找到 `act`。",
      changes: [
        { actor: "act", tone: "ok" },
        { actor: "act", pulse: true },
        { actor: "hit", opacity: 1, scale: 1, at: "with" },
        { actor: "query", text: { t: { text: "找到 act", tone: "ok" } } },
      ],
    },
  ],
};

export default scene;
