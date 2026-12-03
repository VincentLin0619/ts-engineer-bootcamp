// CS 00, 「從算盤到手機：電子時代」: the six steps from ENIAC to the iPhone,
// laid out as a snake (left to right, down, right to left, down, left to
// right) so all six fit with the diagram's arrow labels. Each beat adds one
// step with its year; the caption carries the lesson's detail.

import type { StoryScene } from "../types.ts";

// Wide enough apart that 「整顆 CPU 放進一片晶片」 fits between two boxes.
const LEFT = 92;
const RIGHT = 388;
const ROW = [48, 168, 288] as const;
const BOX_W = 136;

/** A year under a box, starting at the box's left edge. */
function yearAt(boxX: number, row: 0 | 1 | 2): { x: number; y: number } {
  return { x: boxX - BOX_W / 2 + 6, y: ROW[row] + 40 };
}

const scene: StoryScene = {
  id: "cs00-electronic-age",
  title: "電子時代：開關越做越小",
  alt: "六個方塊依序長出來，像蛇一樣走：ENIAC（1945 年）往右到電晶體（1947 年），往下到積體電路（1958–1959 年），往左到微處理器（1971 年），往下到個人電腦（1981 年），再往右到智慧型手機（2007 年）。箭頭依序寫著：開關變小、很多個做在一起、整顆 CPU 放進一片晶片、走進家庭、放進口袋。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "eniac",
      kind: "box",
      icon: "gear",
      x: LEFT,
      y: ROW[0],
      w: BOX_W,
      text: { t: "ENIAC" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-eniac",
      kind: "label",
      ...yearAt(LEFT, 0),
      size: 13,
      anchor: "start",
      text: { t: "1945 年" },
      opacity: 0,
    },
    {
      id: "a1",
      kind: "arrow",
      x: LEFT + BOX_W / 2 + 2,
      y: ROW[0],
      dx: RIGHT - LEFT - BOX_W - 4,
      dy: 0,
      text: { t: "開關變小" },
      opacity: 0,
    },
    {
      id: "transistor",
      kind: "box",
      icon: "cube",
      x: RIGHT,
      y: ROW[0],
      w: BOX_W,
      text: { t: "電晶體" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-transistor",
      kind: "label",
      ...yearAt(RIGHT, 0),
      size: 13,
      anchor: "start",
      text: { t: "1947 年" },
      opacity: 0,
    },
    {
      id: "a2",
      kind: "arrow",
      x: RIGHT,
      y: ROW[0] + 28,
      dx: 0,
      dy: 64,
      text: { t: "很多個做在一起" },
      opacity: 0,
    },
    {
      id: "chip",
      kind: "box",
      icon: "contract",
      x: RIGHT,
      y: ROW[1],
      w: BOX_W,
      text: { t: "積體電路" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-chip",
      kind: "label",
      ...yearAt(RIGHT, 1),
      size: 13,
      anchor: "start",
      text: { t: "1958–1959 年" },
      opacity: 0,
    },
    {
      id: "a3",
      kind: "arrow",
      x: RIGHT - BOX_W / 2 - 2,
      y: ROW[1],
      dx: -(RIGHT - LEFT - BOX_W - 4),
      dy: 0,
      text: { t: "整顆 CPU 放進一片晶片" },
      opacity: 0,
    },
    {
      id: "micro",
      kind: "box",
      icon: "gear",
      x: LEFT,
      y: ROW[1],
      w: BOX_W,
      text: { t: "微處理器" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-micro",
      kind: "label",
      ...yearAt(LEFT, 1),
      size: 13,
      anchor: "start",
      text: { t: "1971 年" },
      opacity: 0,
    },
    {
      id: "a4",
      kind: "arrow",
      x: LEFT,
      y: ROW[1] + 28,
      dx: 0,
      dy: 64,
      text: { t: "走進家庭" },
      opacity: 0,
    },
    {
      id: "pc",
      kind: "box",
      icon: "terminal",
      x: LEFT,
      y: ROW[2],
      w: BOX_W,
      text: { t: "個人電腦" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-pc",
      kind: "label",
      ...yearAt(LEFT, 2),
      size: 13,
      anchor: "start",
      text: { t: "1981 年" },
      opacity: 0,
    },
    {
      id: "a5",
      kind: "arrow",
      x: LEFT + BOX_W / 2 + 2,
      y: ROW[2],
      dx: RIGHT - LEFT - BOX_W - 4,
      dy: 0,
      text: { t: "放進口袋" },
      opacity: 0,
    },
    {
      id: "phone",
      kind: "box",
      icon: "terminal",
      x: RIGHT,
      y: ROW[2],
      w: BOX_W,
      text: { t: "智慧型手機" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "y-phone",
      kind: "label",
      ...yearAt(RIGHT, 2),
      size: 13,
      anchor: "start",
      text: { t: "2007 年" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "1945 年的 ENIAC：用約一萬八千個真空管，佔滿一個大房間。",
      changes: [
        { actor: "eniac", opacity: 1, scale: 1, tone: "active" },
        { actor: "y-eniac", opacity: 1 },
      ],
    },
    {
      caption: "1947 年發明電晶體：比真空管小、省電、不容易壞的開關。",
      focus: ["a1", "transistor"],
      changes: [
        { actor: "eniac", tone: "none" },
        { actor: "a1", opacity: 1, tone: "active" },
        { actor: "transistor", opacity: 1, scale: 1, tone: "active" },
        { actor: "y-transistor", opacity: 1 },
      ],
    },
    {
      caption: "1958–1959 年，積體電路把很多電晶體做在同一片晶片上。",
      changes: [
        { actor: "transistor", tone: "none" },
        { actor: "a1", tone: "none", at: "with" },
        { actor: "a2", opacity: 1, tone: "active" },
        { actor: "chip", opacity: 1, scale: 1, tone: "active" },
        { actor: "y-chip", opacity: 1 },
      ],
    },
    {
      caption: "1971 年的 Intel 4004：整顆 CPU 就在一片晶片上。",
      focus: ["a3", "micro"],
      changes: [
        { actor: "chip", tone: "none" },
        { actor: "a2", tone: "none", at: "with" },
        { actor: "a3", opacity: 1, tone: "active" },
        { actor: "micro", opacity: 1, scale: 1, tone: "active" },
        { actor: "y-micro", opacity: 1 },
      ],
    },
    {
      caption: "1981 年，IBM PC 讓電腦走進辦公室和家庭。",
      changes: [
        { actor: "micro", tone: "none" },
        { actor: "a3", tone: "none", at: "with" },
        { actor: "a4", opacity: 1, tone: "active" },
        { actor: "pc", opacity: 1, scale: 1, tone: "active" },
        { actor: "y-pc", opacity: 1 },
      ],
    },
    {
      caption: "2007 年，iPhone 把電腦放進口袋。開關越做越小，電腦也越來越小。",
      focus: ["a5", "phone"],
      changes: [
        { actor: "pc", tone: "none" },
        { actor: "a4", tone: "none", at: "with" },
        { actor: "a5", opacity: 1, tone: "active" },
        { actor: "phone", opacity: 1, scale: 1, tone: "ok" },
        { actor: "y-phone", opacity: 1 },
      ],
    },
  ],
};

export default scene;
