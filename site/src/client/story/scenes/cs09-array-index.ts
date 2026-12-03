// CS 09, 「陣列：同一排連號的座位」: reading `scores[3]`. The five scores sit
// at consecutive addresses; the computer looks up the start address (1000)
// and the size of one slot (8 bytes), works out 1000 + 3 × 8 = 1024 and
// jumps straight there to read 78. Numbers are the lesson's own example.

import type { StoryScene } from "../types.ts";

const SCORES = ["85", "92", "67", "78", "90"] as const;
const ROW_Y = 160;
// Centre x of slot `index`.
const slotX = (index: number): number => 120 + index * 64;

const scene: StoryScene = {
  id: "cs09-array-index",
  title: "用索引讀陣列：一個算式就到",
  alt: "五個分數 85、92、67、78、90 排在連續的格子裡，索引 0 到 4。要讀 scores[3]：先查起點位址 1000、每格 8 個位元組，套算式 1000 + 3 × 8 = 1024，直接跳到位址 1024，讀出 78。",
  floor: null,
  actors: [
    ...SCORES.map((value, index) => ({
      id: `c${index}`,
      kind: "cell" as const,
      x: slotX(index),
      y: ROW_Y,
      w: 56,
      text: { v: value, i: `[${index}]` },
      opacity: 0,
    })),
    {
      id: "want",
      kind: "pill",
      x: 120,
      y: 44,
      w: 130,
      tint: "foam",
      text: { t: "要讀 scores[3]" },
      opacity: 0,
    },
    {
      id: "look",
      kind: "arrow",
      x: 120,
      y: 62,
      dx: 0,
      dy: 44,
      text: { t: "查陣列的起點" },
      opacity: 0,
    },
    {
      id: "addr0",
      kind: "label",
      x: slotX(0),
      y: 122,
      size: 13,
      mono: true,
      text: { t: { text: "1000", tone: "active" } },
      opacity: 0,
    },
    {
      id: "step",
      kind: "arrow",
      x: slotX(0),
      y: 248,
      dx: 64,
      dy: 0,
      text: { t: "每格 8 個位元組" },
      opacity: 0,
    },
    {
      id: "calc",
      kind: "arrow",
      x: 150,
      y: 112,
      dx: 98,
      dy: -54,
      opacity: 0,
    },
    {
      id: "formula",
      kind: "label",
      x: 330,
      y: 44,
      size: 14,
      mono: true,
      text: { t: "" },
    },
    {
      id: "jump",
      kind: "arrow",
      x: slotX(3),
      y: 60,
      dx: 0,
      dy: 46,
      text: { t: "直接跳過去" },
      opacity: 0,
    },
    {
      id: "addr3",
      kind: "label",
      x: slotX(3),
      y: 122,
      size: 13,
      mono: true,
      text: { t: { text: "1024", tone: "active" } },
      opacity: 0,
    },
    {
      id: "result",
      kind: "label",
      x: slotX(3),
      y: 252,
      size: 15,
      text: { t: { text: "讀出 78", tone: "ok" } },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "陣列把五個分數放在連續的位址上，一個緊挨著一個。",
      changes: [
        { actor: "c0", opacity: 1 },
        { actor: "c1", opacity: 1, at: 160 },
        { actor: "c2", opacity: 1, at: 320 },
        { actor: "c3", opacity: 1, at: 480 },
        { actor: "c4", opacity: 1, at: 640 },
      ],
    },
    {
      caption: "要讀 `scores[3]`：索引 3 的意思是「離起點 3 格」。",
      changes: [
        { actor: "want", opacity: 1 },
        { actor: "c3", text: { i: { text: "[3]", tone: "active" } } },
      ],
    },
    {
      caption: "先查陣列的起點：起點位址 1000，每格 8 個位元組。",
      changes: [
        { actor: "look", opacity: 1 },
        { actor: "addr0", opacity: 1 },
        { actor: "step", opacity: 1 },
      ],
    },
    {
      caption: "套算式：起點 + 索引 × 每格大小 = 1000 + 3 × 8 = 1024。",
      changes: [
        { actor: "calc", opacity: 1 },
        { actor: "formula", text: { t: "1000 + 3 × 8 = 1024" }, typing: true },
      ],
    },
    {
      caption: "不用從頭一格一格找，直接跳到位址 1024。",
      changes: [
        { actor: "addr0", text: { t: "1000" } },
        { actor: "jump", opacity: 1, tone: "active", at: "with" },
        { actor: "addr3", opacity: 1 },
        { actor: "c3", tone: "active", at: "with" },
      ],
    },
    {
      caption: "讀出位址 1024 的值 78。不管陣列多長，都是這兩個動作：O(1)。",
      changes: [
        { actor: "jump", tone: "none" },
        { actor: "c3", pulse: true, at: "with" },
        { actor: "result", opacity: 1 },
      ],
    },
  ],
};

export default scene;
