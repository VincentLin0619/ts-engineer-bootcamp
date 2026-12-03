// Day 01, 「變數：幫值取名字」: reassigning a `let` variable. The name
// `completedDays` is a name tag stuck on the value 0; `completedDays = 1`
// peels it off and sticks it on 1. Same lines as examples/02-variables.ts.

import type { StoryScene } from "../types.ts";

// Where the two values sit, and the height of the name tag above them.
const ZERO = 150;
const ONE = 330;
const TAG_Y = 138;

const scene: StoryScene = {
  id: "day01-let-reassign",
  title: "重新指派：名牌換到另一個值",
  alt: "上面是兩行程式。第一行 let completedDays = 0 宣告變數，名牌 completedDays 貼在值 0 上；第二行 completedDays = 1 重新指派，名牌從 0 撕下來，貼到值 1 上，0 變淡。",
  floor: null,
  actors: [
    {
      id: "code",
      kind: "card",
      x: 240,
      y: 60,
      w: 260,
      rows: 2,
      tint: "iris",
      text: { tag: "程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "zero",
      kind: "cell",
      x: ZERO,
      y: 210,
      text: { v: "0" },
      opacity: 0,
    },
    {
      id: "one",
      kind: "cell",
      x: ONE,
      y: 210,
      text: { v: "1" },
      opacity: 0,
    },
    {
      id: "reassign",
      kind: "arrow",
      x: ZERO + 61,
      y: TAG_Y,
      dx: ONE - ZERO - 122,
      dy: 0,
      text: { t: "重新指派" },
      opacity: 0,
    },
    {
      id: "points",
      kind: "arrow",
      x: ZERO,
      y: TAG_Y + 16,
      dx: 0,
      dy: 28,
      opacity: 0,
    },
    {
      id: "name",
      kind: "pill",
      x: ZERO,
      y: TAG_Y,
      w: 116,
      tint: "foam",
      text: { t: "completedDays" },
      opacity: 0,
      scale: 0.8,
    },
  ],
  beats: [
    {
      caption: "`let completedDays = 0;`：用關鍵字 `let` 宣告一個變數。",
      changes: [
        { actor: "code", opacity: 1, scale: 1 },
        {
          actor: "code",
          text: { r1: { text: "let completedDays = 0;", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "`=` 是指派：把右邊的值 `0` 交給左邊的名字，名牌貼上 `0`。",
      changes: [
        { actor: "zero", opacity: 1 },
        { actor: "name", opacity: 1, scale: 1 },
        { actor: "points", opacity: 1 },
      ],
    },
    {
      caption: "`completedDays = 1;` 是重新指派，注意這一行沒有 `let`。",
      changes: [
        { actor: "code", text: { r1: "let completedDays = 0;" } },
        {
          actor: "code",
          text: { r2: { text: "completedDays = 1;", tone: "active" } },
          typing: true,
        },
        { actor: "one", opacity: 1 },
      ],
    },
    {
      caption: "名牌從 `0` 撕下來，貼到另一個值 `1` 上。",
      changes: [
        { actor: "reassign", opacity: 1, tone: "active" },
        { actor: "name", x: ONE, arc: 40, dur: 1000 },
        { actor: "points", x: ONE, arc: 40, dur: 1000, at: "with" },
        { actor: "zero", tone: "dim" },
        { actor: "reassign", tone: "none", at: "with" },
      ],
    },
    {
      caption: "之後叫 `completedDays` 這個名字，拿到的就是 `1`。",
      changes: [
        { actor: "name", pulse: true },
        { actor: "one", tone: "ok", at: "with" },
      ],
    },
  ],
};

export default scene;
