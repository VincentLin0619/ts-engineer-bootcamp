// CS 00, 「從算盤到手機：機械時代」: the lesson's timeline built up one step
// per beat, from the abacus to Ada Lovelace's program. Each step is a box
// with its year beside it; the arrow into it carries the diagram's reason
// ("機器開始自己算" …), and the caption repeats the lesson's one-line story.

import type { StoryScene } from "../types.ts";

// Rows of the timeline, top to bottom.
const ROW = [36, 108, 180, 252, 324] as const;
const BOX_X = 170;
const YEAR_X = 330;

/** The arrow that runs from the box above `row` down into it. */
function arrowInto(row: 1 | 2 | 3 | 4): { x: number; y: number } {
  const above = ROW[row - 1] ?? ROW[0];
  return { x: BOX_X, y: above + 27 };
}

const scene: StoryScene = {
  id: "cs00-mechanical-age",
  title: "機械時代：從算盤到第一個程式",
  alt: "由上往下長出五個方塊：算盤；Pascal 的計算機（1642 年）；Jacquard 織布機（1804 年）；Babbage 的分析機（1837 年）；Ada Lovelace 的程式（1843 年）。方塊之間的箭頭依序寫著：機器開始自己算、機器開始讀資料、讀進來的變成指令、有人替它寫步驟。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "abacus",
      kind: "box",
      icon: "cube",
      x: BOX_X,
      y: ROW[0],
      w: 208,
      text: { t: "算盤" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a1",
      kind: "arrow",
      ...arrowInto(1),
      dx: 0,
      dy: 18,
      text: { t: "機器開始自己算" },
      opacity: 0,
    },
    {
      id: "pascal",
      kind: "box",
      icon: "gear",
      x: BOX_X,
      y: ROW[1],
      w: 208,
      text: { t: "Pascal 的計算機" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y1642",
      kind: "pill",
      x: YEAR_X,
      y: ROW[1],
      w: 76,
      text: { t: "1642 年" },
      opacity: 0,
    },
    {
      id: "a2",
      kind: "arrow",
      ...arrowInto(2),
      dx: 0,
      dy: 18,
      text: { t: "機器開始讀資料" },
      opacity: 0,
    },
    {
      id: "jacquard",
      kind: "box",
      icon: "file",
      x: BOX_X,
      y: ROW[2],
      w: 208,
      text: { t: "Jacquard 織布機" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y1804",
      kind: "pill",
      x: YEAR_X,
      y: ROW[2],
      w: 76,
      text: { t: "1804 年" },
      opacity: 0,
    },
    {
      id: "a3",
      kind: "arrow",
      ...arrowInto(3),
      dx: 0,
      dy: 18,
      text: { t: "讀進來的變成指令" },
      opacity: 0,
    },
    {
      id: "babbage",
      kind: "box",
      icon: "gear",
      x: BOX_X,
      y: ROW[3],
      w: 208,
      text: { t: "Babbage 的分析機" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y1837",
      kind: "pill",
      x: YEAR_X,
      y: ROW[3],
      w: 76,
      text: { t: "1837 年" },
      opacity: 0,
    },
    {
      id: "a4",
      kind: "arrow",
      ...arrowInto(4),
      dx: 0,
      dy: 18,
      text: { t: "有人替它寫步驟" },
      opacity: 0,
    },
    {
      id: "ada",
      kind: "box",
      icon: "fn",
      x: BOX_X,
      y: ROW[4],
      w: 208,
      text: { t: "Ada Lovelace 的程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y1843",
      kind: "pill",
      x: YEAR_X,
      y: ROW[4],
      w: 76,
      text: { t: "1843 年" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "算盤用珠子記數字，但計算還是靠人的手和腦。",
      changes: [
        { actor: "abacus", opacity: 1, scale: 1, tone: "active" },
        { actor: "abacus", pulse: true },
      ],
    },
    {
      caption: "1642 年，Pascal 用齒輪做加減：機器開始自己算。",
      changes: [
        { actor: "abacus", tone: "none" },
        { actor: "a1", opacity: 1, tone: "active" },
        { actor: "pascal", opacity: 1, scale: 1, tone: "active" },
        { actor: "y1642", opacity: 1 },
      ],
    },
    {
      caption:
        "1804 年，Jacquard 織布機讀打孔卡：換一疊卡片，就織出另一種花紋。",
      changes: [
        { actor: "pascal", tone: "none" },
        { actor: "a1", tone: "none", at: "with" },
        { actor: "a2", opacity: 1, tone: "active" },
        { actor: "jacquard", opacity: 1, scale: 1, tone: "active" },
        { actor: "y1804", opacity: 1 },
      ],
    },
    {
      caption: "1837 年，Babbage 設計分析機：用打孔卡輸入指令，可以換程式。",
      changes: [
        { actor: "jacquard", tone: "none" },
        { actor: "a2", tone: "none", at: "with" },
        { actor: "a3", opacity: 1, tone: "active" },
        { actor: "babbage", opacity: 1, scale: 1, tone: "active" },
        { actor: "y1837", opacity: 1 },
      ],
    },
    {
      caption: "1843 年，Ada Lovelace 替分析機寫了步驟，被認為是第一個程式。",
      changes: [
        { actor: "babbage", tone: "none" },
        { actor: "a3", tone: "none", at: "with" },
        { actor: "a4", opacity: 1, tone: "active" },
        { actor: "ada", opacity: 1, scale: 1, tone: "ok" },
        { actor: "y1843", opacity: 1 },
      ],
    },
  ],
};

export default scene;
