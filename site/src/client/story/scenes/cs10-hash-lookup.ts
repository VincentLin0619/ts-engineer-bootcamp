// CS 10, 「雜湊函式：把名字算成格子編號」: looking up the key "milk" in a
// 10-bucket table. The hash function adds the character codes
// (109+105+108+107 = 429), takes the remainder by 10 (9), walks straight to
// bucket 9 and compares the key there. "eggs" in bucket 2 is the lesson's
// other example (hashText("eggs", 10) is 2).

import type { StoryScene } from "../types.ts";

const ROW_Y = 214;
// Centre x of bucket `index`.
const bucketX = (index: number): number => 27 + index * 46;
const STORED: Record<number, string> = { 2: "eggs", 9: "milk" };

const scene: StoryScene = {
  id: "cs10-hash-lookup",
  title: "用 key 找東西：算一下就知道哪一格",
  alt: "下面是 10 格的櫃子，第 2 格放 eggs，第 9 格放 milk。key milk 交給雜湊函式：四個字的編號加起來 109+105+108+107 = 429，429 % 10 = 9，直接走到第 9 格，比對 key 是 milk，找到它的 value。",
  floor: null,
  actors: [
    ...Array.from({ length: 10 }, (_, index) => ({
      id: `b${index}`,
      kind: "cell" as const,
      x: bucketX(index),
      y: ROW_Y,
      w: 44,
      tint: "muted" as const,
      // Empty buckets stay faint; the ones holding a key stand out.
      tone: STORED[index] ? ("none" as const) : ("dim" as const),
      text: { v: STORED[index] ?? "", i: String(index) },
    })),
    {
      id: "key",
      kind: "pill",
      x: 50,
      y: 44,
      w: 84,
      tint: "foam",
      text: { t: "key: milk" },
      opacity: 0,
    },
    {
      id: "feed",
      kind: "arrow",
      x: 96,
      y: 44,
      dx: 34,
      dy: 0,
      opacity: 0,
    },
    {
      id: "hash",
      kind: "box",
      icon: "fn",
      x: 205,
      y: 44,
      w: 140,
      text: { t: "雜湊函式" },
    },
    {
      id: "sum",
      kind: "label",
      x: 200,
      y: 98,
      size: 13,
      mono: true,
      text: { t: "" },
    },
    {
      id: "mod-arrow",
      kind: "arrow",
      x: 298,
      y: 98,
      dx: 48,
      dy: 0,
      text: { t: "取餘數" },
      opacity: 0,
    },
    {
      id: "mod",
      kind: "label",
      x: 404,
      y: 98,
      size: 14,
      mono: true,
      text: { t: "" },
    },
    {
      id: "go",
      kind: "arrow",
      x: bucketX(9),
      y: 114,
      dx: 0,
      dy: 74,
      text: { t: "直接走到" },
      opacity: 0,
    },
    {
      id: "found",
      kind: "label",
      x: 400,
      y: 284,
      size: 13,
      text: { t: { text: "找到 milk 的 value", tone: "ok" } },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "要找 key `milk`：先把它交給雜湊函式。",
      changes: [
        { actor: "key", opacity: 1 },
        { actor: "feed", opacity: 1 },
        { actor: "hash", tone: "active" },
      ],
    },
    {
      caption: "把四個字的編號加起來：109+105+108+107 = 429。",
      changes: [
        {
          actor: "sum",
          text: { t: "109+105+108+107 = 429" },
          typing: true,
        },
      ],
    },
    {
      caption: "除以 10 取餘數：`429 % 10` 是 9。",
      changes: [
        { actor: "hash", tone: "none" },
        { actor: "mod-arrow", opacity: 1, at: "with" },
        { actor: "mod", text: { t: "429 % 10 = 9" }, typing: true },
      ],
    },
    {
      caption: "直接走到第 9 格，不用從頭一個一個看。",
      changes: [
        { actor: "go", opacity: 1, tone: "active" },
        { actor: "b9", tone: "active" },
      ],
    },
    {
      caption: "在第 9 格裡比對 key：是 `milk`，找到它的 value。",
      changes: [
        { actor: "go", tone: "none" },
        { actor: "b9", tone: "ok", at: "with" },
        { actor: "b9", text: { v: { text: "milk", tone: "ok" } } },
        { actor: "found", opacity: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
