// Day 02, 「Union 與 literal type」: a type as a set. `string` holds every
// text; `Priority` circles only "low", "medium" and "high" inside it. A
// value outside the inner circle ("urgent", or the typo "midium") is
// stopped. The two frames stand for the diagram's nested boxes.

import type { StoryScene } from "../types.ts";

const UNION = 'type Priority = "low" | "medium" | "high"';

const scene: StoryScene = {
  id: "day02-union-set",
  title: "型別是集合：Priority 只圈出三個值",
  alt: '外框是 string，裡面放著 "low"、"medium"、"high"、"urgent"、"買牛奶" 這些文字。內框 Priority 只圈住 "low"、"medium"、"high" 三個值。"urgent" 在外框裡、內框外，被打叉；打錯字的 "midium" 也被打叉。',
  floor: null,
  actors: [
    {
      id: "code",
      kind: "label",
      x: 240,
      y: 20,
      size: 13,
      mono: true,
      text: { t: UNION },
      opacity: 0,
    },
    {
      id: "all",
      kind: "card",
      x: 240,
      y: 160,
      w: 320,
      rows: 9,
      tint: "muted",
      text: { tag: "string：任何文字都可以" },
      opacity: 0,
      scale: 0.96,
    },
    {
      id: "union",
      kind: "card",
      x: 240,
      y: 120,
      w: 288,
      rows: 2,
      tint: "iris",
      text: { tag: "Priority：只允許這三個值" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "low",
      kind: "pill",
      x: 164,
      y: 136,
      w: 56,
      tint: "gold",
      text: { t: '"low"' },
      opacity: 0,
    },
    {
      id: "medium",
      kind: "pill",
      x: 242,
      y: 136,
      w: 76,
      tint: "gold",
      text: { t: '"medium"' },
      opacity: 0,
    },
    {
      id: "high",
      kind: "pill",
      x: 320,
      y: 136,
      w: 62,
      tint: "gold",
      text: { t: '"high"' },
      opacity: 0,
    },
    {
      id: "urgent",
      kind: "pill",
      x: 168,
      y: 202,
      w: 76,
      tint: "gold",
      text: { t: '"urgent"' },
      opacity: 0,
    },
    {
      id: "milk",
      kind: "pill",
      x: 314,
      y: 202,
      w: 70,
      tint: "gold",
      text: { t: '"買牛奶"' },
      opacity: 0,
    },
    {
      id: "typo",
      kind: "pill",
      x: 242,
      y: 250,
      w: 76,
      tint: "gold",
      text: { t: '"midium"' },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "no-urgent",
      kind: "badge",
      glyph: "cross",
      x: 216,
      y: 186,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "no-typo",
      kind: "badge",
      glyph: "cross",
      x: 290,
      y: 234,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "把型別想成一個集合：`string` 這個集合裝著所有文字。",
      changes: [
        { actor: "all", opacity: 1, scale: 1 },
        { actor: "low", opacity: 1, at: 300 },
        { actor: "urgent", opacity: 1, at: 450 },
        { actor: "medium", opacity: 1, at: 600 },
        { actor: "milk", opacity: 1, at: 750 },
        { actor: "high", opacity: 1, at: 900 },
      ],
    },
    {
      caption: "`Priority` 用 `|` 接起三個 literal type，只圈出其中三個值。",
      focus: ["union"],
      changes: [
        { actor: "code", opacity: 1 },
        { actor: "union", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`Priority` 型別的變數只能放內圈的三個值。",
      changes: [
        { actor: "low", tone: "ok", pulse: true },
        { actor: "medium", tone: "ok", pulse: true, at: 200 },
        { actor: "high", tone: "ok", pulse: true, at: 400 },
      ],
    },
    {
      caption: '`"urgent"` 是文字，但不在內圈，所以會被擋下來。',
      changes: [
        {
          actor: "urgent",
          tone: "error",
          text: { t: { text: '"urgent"', tone: "error" } },
        },
        { actor: "no-urgent", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: '打錯字也會被擋下來，例如把 `"medium"` 打成 `"midium"`。',
      changes: [
        { actor: "typo", opacity: 1, scale: 1 },
        {
          actor: "typo",
          tone: "error",
          text: { t: { text: '"midium"', tone: "error" } },
        },
        { actor: "no-typo", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
