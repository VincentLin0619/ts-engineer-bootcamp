// CS 15, 「命令式：一步一步改變狀態」: how the state `total` changes while
// the loop walks through `orders`. Four boxes stacked top to bottom are the
// four values of `total`; the pill on the right is the drink the loop is
// looking at, and each arrow says whether that drink is added.

import type { StoryScene } from "../types.ts";

// Centre x of the column of states, and the centre y of each state.
const COL = 220;
const STATE_Y = [36, 122, 208, 294] as const;
// Arrows run between two states (from just under one box to just above the
// next); the drink pill sits beside each arrow.
const ARROW_TOP = [63, 149, 235] as const;
const ARROW_LEN = 32;
const DRINK_X = 340;
const DRINK_Y = [79, 165, 251] as const;

const scene: StoryScene = {
  id: "cs15-imperative-total",
  title: "total 一步一步改變",
  alt: "四個方塊由上往下排，依序是 total = 0、total = 0、total = 55、total = 90。右邊的飲料標籤依序換成紅茶 M 30、珍珠奶茶 L 55、綠茶 L 35；每走一步，箭頭寫著這一杯加不加，下一個方塊就是新的 total。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "s0",
      kind: "cell",
      x: COL,
      y: STATE_Y[0],
      w: 104,
      text: { v: "total = 0" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "s1",
      kind: "cell",
      x: COL,
      y: STATE_Y[1],
      w: 104,
      text: { v: "total = 0" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "s2",
      kind: "cell",
      x: COL,
      y: STATE_Y[2],
      w: 104,
      text: { v: "total = 55" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "s3",
      kind: "cell",
      x: COL,
      y: STATE_Y[3],
      w: 104,
      text: { v: "total = 90" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "a1",
      kind: "arrow",
      x: COL,
      y: ARROW_TOP[0],
      dx: 0,
      dy: ARROW_LEN,
      text: { t: "紅茶：中杯，不加" },
      opacity: 0,
    },
    {
      id: "a2",
      kind: "arrow",
      x: COL,
      y: ARROW_TOP[1],
      dx: 0,
      dy: ARROW_LEN,
      text: { t: "珍珠奶茶：大杯，加 55" },
      opacity: 0,
    },
    {
      id: "a3",
      kind: "arrow",
      x: COL,
      y: ARROW_TOP[2],
      dx: 0,
      dy: ARROW_LEN,
      text: { t: "綠茶：大杯，加 35" },
      opacity: 0,
    },
    // The drink the for loop is looking at right now.
    {
      id: "drink",
      kind: "pill",
      x: DRINK_X,
      y: DRINK_Y[0],
      w: 110,
      text: { t: "紅茶 M 30" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "迴圈開始前，`total` 是 0：這就是會一路改變的狀態。",
      changes: [{ actor: "s0", opacity: 1, scale: 1, tone: "active" }],
    },
    {
      caption: "第一杯紅茶是中杯，不加：`total` 還是 0。",
      changes: [
        { actor: "drink", opacity: 1, tone: "dim" },
        { actor: "s0", tone: "none", at: "with" },
        { actor: "a1", opacity: 1, tone: "active" },
        { actor: "s1", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "珍珠奶茶是大杯，加上 55：`total` 變成 55。",
      changes: [
        {
          actor: "drink",
          y: DRINK_Y[1],
          tone: "active",
          text: { t: "珍珠奶茶 L 55" },
        },
        { actor: "a1", tone: "none", at: "with" },
        { actor: "s1", tone: "none", at: "with" },
        { actor: "a2", opacity: 1, tone: "active" },
        { actor: "s2", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "綠茶也是大杯，再加 35：`total` 變成 90。",
      changes: [
        { actor: "drink", y: DRINK_Y[2], text: { t: "綠茶 L 35" } },
        { actor: "a2", tone: "none", at: "with" },
        { actor: "s2", tone: "none", at: "with" },
        { actor: "a3", opacity: 1, tone: "active" },
        { actor: "s3", opacity: 1, scale: 1, tone: "ok" },
      ],
    },
    {
      caption: "要知道 `total` 現在是多少，得從頭跟著每一步走一遍。",
      focus: ["s2", "s3"],
      changes: [
        { actor: "drink", opacity: 0 },
        { actor: "a3", tone: "none", at: "with" },
        { actor: "s0", pulse: true, at: 300 },
        { actor: "s1", pulse: true, at: 650 },
        { actor: "s2", pulse: true, at: 1000 },
        { actor: "s3", pulse: true, at: 1350 },
      ],
    },
  ],
};

export default scene;
