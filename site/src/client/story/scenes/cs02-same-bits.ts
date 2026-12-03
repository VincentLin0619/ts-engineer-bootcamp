// CS 02, 「同一串位元，不同的意思」: the byte 0100 0001 read three ways. As an
// integer it is 65 (the places holding a 1 add up, as in CS 01), as ASCII
// text it is A, as a colour's brightness it is 65 out of 255, rather dark.

import type { StoryScene } from "../types.ts";

const BITS = ["0", "1", "0", "0", "0", "0", "0", "1"] as const;
const PLACES = ["128", "64", "32", "16", "8", "4", "2", "1"] as const;
const BIT_X = [107, 145, 183, 221, 259, 297, 335, 373] as const;
const BYTE_Y = 56;
const RESULT_Y = 200;
// The brightness meter: a full track of 255 and a fill of 65 from its left.
const METER = { x: 384, w: 120 } as const;
const FILL_W = Math.round((METER.w * 65) / 255);

const scene: StoryScene = {
  id: "cs02-same-bits",
  title: "同一個位元組，三種讀法",
  alt: "上面是一個位元組 0100 0001。三條箭頭往下：當成整數讀，是 1 的位置 64 和 1 加起來是 65；當成 ASCII 文字讀是 A；當成顏色的亮度讀，是 255 裡的 65，偏暗。",
  floor: null,
  actors: [
    {
      id: "byte-label",
      kind: "label",
      x: 240,
      y: 18,
      size: 14,
      text: { t: "一個位元組" },
      opacity: 0,
    },
    ...BITS.map((bit, index): StoryScene["actors"][number] => ({
      id: `bit${index + 1}`,
      kind: "cell",
      x: BIT_X[index] ?? 0,
      y: BYTE_Y,
      w: 34,
      text: { v: bit },
      opacity: 0,
      scale: 0.8,
    })),
    {
      id: "a-int",
      kind: "arrow",
      x: 170,
      y: 112,
      dx: -74,
      dy: 54,
      opacity: 0,
    },
    // The slanted arrows' own labels would sit on the line, so these two
    // labels stand beside the arrows instead.
    {
      id: "int-label",
      kind: "label",
      x: 120,
      y: 128,
      size: 13,
      anchor: "end",
      text: { t: "當成整數" },
      opacity: 0,
    },
    {
      id: "a-text",
      kind: "arrow",
      x: 240,
      y: 112,
      dx: 0,
      dy: 54,
      text: { t: "當成文字" },
      opacity: 0,
    },
    {
      id: "a-color",
      kind: "arrow",
      x: 310,
      y: 112,
      dx: 74,
      dy: 54,
      opacity: 0,
    },
    {
      id: "color-label",
      kind: "label",
      x: 360,
      y: 128,
      size: 13,
      anchor: "start",
      text: { t: "當成亮度" },
      opacity: 0,
    },
    {
      id: "number",
      kind: "cell",
      x: 96,
      y: RESULT_Y,
      w: 56,
      tint: "gold",
      text: { v: "65" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "number-note",
      kind: "label",
      x: 96,
      y: 246,
      size: 13,
      mono: true,
      text: { t: "64 + 1" },
      opacity: 0,
    },
    {
      id: "letter",
      kind: "cell",
      x: 240,
      y: RESULT_Y,
      w: 46,
      tint: "gold",
      text: { v: "A" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "letter-note",
      kind: "label",
      x: 240,
      y: 246,
      size: 13,
      text: { t: "ASCII 的 65 號" },
      opacity: 0,
    },
    {
      id: "track",
      kind: "bar",
      x: METER.x,
      y: RESULT_Y,
      w: METER.w,
      h: 22,
      tint: "muted",
      opacity: 0,
    },
    {
      id: "fill",
      kind: "bar",
      x: METER.x - METER.w / 2 + FILL_W / 2,
      y: RESULT_Y,
      w: FILL_W,
      h: 22,
      tint: "gold",
      opacity: 0,
    },
    {
      id: "brightness-note",
      kind: "label",
      x: METER.x,
      y: 236,
      size: 13,
      text: { t: "255 裡的 65，偏暗" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "這是一個位元組：`0100 0001`。它代表什麼？",
      changes: [
        { actor: "byte-label", opacity: 1 },
        ...BIT_X.map((_, index) => ({
          actor: `bit${index + 1}`,
          opacity: 1,
          scale: 1,
          dur: 240,
          at: 200 + index * 100,
        })),
      ],
    },
    {
      caption: "當成整數讀：是 1 的位置加起來，64 + 1 = 65。",
      changes: [
        { actor: "a-int", opacity: 1 },
        { actor: "int-label", opacity: 1, at: "with" },
        ...PLACES.map((place, index) => ({
          actor: `bit${index + 1}`,
          text: { i: place },
          at: index === 0 ? 280 : ("with" as const),
        })),
        { actor: "bit2", tone: "active", at: 700 },
        { actor: "bit8", tone: "active", at: "with" },
        { actor: "number", opacity: 1, scale: 1 },
        { actor: "number-note", opacity: 1 },
      ],
    },
    {
      caption: "當成 ASCII 文字讀：65 號是 `A`。",
      changes: [
        { actor: "bit2", tone: "none" },
        { actor: "bit8", tone: "none", at: "with" },
        { actor: "a-text", opacity: 1, at: "with" },
        { actor: "letter", opacity: 1, scale: 1 },
        { actor: "letter-note", opacity: 1 },
      ],
    },
    {
      caption: "當成顏色的亮度讀：是 255 裡的 65，偏暗。",
      changes: [
        { actor: "a-color", opacity: 1 },
        { actor: "color-label", opacity: 1, at: "with" },
        { actor: "track", opacity: 1 },
        { actor: "fill", opacity: 1 },
        { actor: "brightness-note", opacity: 1 },
      ],
    },
    {
      caption: "位元本身沒有意思，要看你用什麼規則去讀。",
      focus: ["bit1", "bit8"],
      changes: [
        ...BIT_X.map((_, index) => ({
          actor: `bit${index + 1}`,
          pulse: true,
          at: index * 80,
        })),
        { actor: "a-int", tone: "active", at: 900 },
        { actor: "a-text", tone: "active", at: "with" },
        { actor: "a-color", tone: "active", at: "with" },
      ],
    },
  ],
};

export default scene;
