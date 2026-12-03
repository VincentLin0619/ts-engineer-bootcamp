// CS 01, 「位元組與容量單位」: eight bits make a byte, and from there every
// 1,000 of a unit make the next one: B, KB, MB, GB, TB. Each unit gets one of
// the lesson's rough sizes beside it (a letter, a photo, a film, a disk).

import type { StoryScene } from "../types.ts";

const BITS = ["1", "0", "1", "1", "0", "0", "1", "0"] as const;
const UNIT_X = 200;
// Centre y of each unit, top to bottom: B, KB, MB, GB, TB.
const UNIT_Y = [100, 156, 212, 268, 324] as const;
const UNITS = [
  "B 位元組",
  "KB 千位元組",
  "MB 百萬位元組",
  "GB 十億位元組",
  "TB 兆位元組",
] as const;
const UNIT_IDS = ["b", "kb", "mb", "gb", "tb"] as const;
const EXAMPLE_X = 284;

const scene: StoryScene = {
  id: "cs01-byte-units",
  title: "從位元組到 TB",
  alt: "上面一排 8 個位元被框成一組，下面寫著「B 位元組」。往下每一條「1,000 個」的箭頭接到下一個單位：KB 千位元組、MB 百萬位元組、GB 十億位元組、TB 兆位元組。旁邊標著例子：一個英文字母、手機照片約 3 MB、兩小時電影約 4 GB、1 TB 的硬碟。",
  height: 350,
  floor: null,
  actors: [
    {
      id: "group",
      kind: "bar",
      x: UNIT_X,
      y: 40,
      w: 266,
      h: 58,
      opacity: 0,
    },
    ...BITS.map((bit, index): StoryScene["actors"][number] => ({
      id: `bit${index + 1}`,
      kind: "cell",
      x: 88 + index * 32,
      y: 40,
      w: 30,
      text: { v: bit },
    })),
    {
      id: "bits-label",
      kind: "label",
      x: 340,
      y: 40,
      size: 14,
      anchor: "start",
      text: { t: "8 個位元" },
    },
    ...UNIT_IDS.map((id, index): StoryScene["actors"][number] => ({
      id,
      kind: "pill",
      x: UNIT_X,
      y: UNIT_Y[index] ?? 0,
      w: 124,
      tint: "gold",
      text: { t: UNITS[index] ?? "" },
      opacity: 0,
      scale: 0.8,
    })),
    // The arrow below unit k leads to unit k + 1.
    ...UNIT_Y.slice(0, 4).map((y, index): StoryScene["actors"][number] => ({
      id: `step${index + 1}`,
      kind: "arrow",
      x: UNIT_X,
      y: y + 16,
      dx: 0,
      dy: 24,
      text: { t: "1,000 個" },
      opacity: 0,
    })),
    {
      id: "ex-b",
      kind: "label",
      x: EXAMPLE_X,
      y: UNIT_Y[0],
      size: 13,
      anchor: "start",
      text: { t: "一個英文字母" },
      opacity: 0,
    },
    {
      id: "ex-mb",
      kind: "label",
      x: EXAMPLE_X,
      y: UNIT_Y[2],
      size: 13,
      anchor: "start",
      text: { t: "手機照片約 3 MB" },
      opacity: 0,
    },
    {
      id: "ex-gb",
      kind: "label",
      x: EXAMPLE_X,
      y: UNIT_Y[3],
      size: 13,
      anchor: "start",
      text: { t: "兩小時電影約 4 GB" },
      opacity: 0,
    },
    {
      id: "ex-tb",
      kind: "label",
      x: EXAMPLE_X,
      y: UNIT_Y[4],
      size: 13,
      anchor: "start",
      text: { t: "1 TB 的硬碟" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "電腦把 8 個位元當成一組，叫做一個位元組（byte），寫成 B。",
      changes: [
        { actor: "group", opacity: 1 },
        { actor: "b", opacity: 1, scale: 1 },
        { actor: "ex-b", opacity: 1 },
      ],
    },
    {
      caption: "1,000 個位元組是 1 KB（千位元組）。",
      changes: [
        { actor: "step1", opacity: 1 },
        { actor: "kb", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "再 1,000 倍是 MB（百萬位元組）：一張手機照片大約 3 MB。",
      changes: [
        { actor: "step2", opacity: 1 },
        { actor: "mb", opacity: 1, scale: 1 },
        { actor: "ex-mb", opacity: 1 },
      ],
    },
    {
      caption: "再 1,000 倍是 GB（十億位元組）：兩小時的電影大約 4 GB。",
      changes: [
        { actor: "step3", opacity: 1 },
        { actor: "gb", opacity: 1, scale: 1 },
        { actor: "ex-gb", opacity: 1 },
      ],
    },
    {
      caption: "再 1,000 倍是 TB（兆位元組），例如 1 TB 的硬碟。",
      changes: [
        { actor: "step4", opacity: 1 },
        { actor: "tb", opacity: 1, scale: 1 },
        { actor: "ex-tb", opacity: 1 },
      ],
    },
    {
      caption: "位元組再往上，每 1,000 倍換一個單位。",
      changes: [
        { actor: "step1", tone: "active", pulse: true },
        { actor: "step2", tone: "active", pulse: true, at: 250 },
        { actor: "step3", tone: "active", pulse: true, at: 500 },
        { actor: "step4", tone: "active", pulse: true, at: 750 },
      ],
    },
  ],
};

export default scene;
