// Day 01, 「型別檢查怎麼保護你」: what `bun check` does with
// `completedDays = "three"`. It compares the value's type with the
// variable's type; a match passes, a mismatch is reported as TS2322 before
// the program ever runs. Lines from examples/04-type-errors.ts.

import type { StoryScene } from "../types.ts";

const NODE = { x: 240, y: 160 } as const;

const scene: StoryScene = {
  id: "day01-type-check",
  title: "bun check 怎麼比對型別",
  alt: '上面是程式：let completedDays = 0，接著 completedDays = "three"。bun check 開始比對：左邊是值 "three"，型別 string；右邊是變數 completedDays，型別 number。中間的問號問兩個型別符不符合。符合就走左下，通過檢查；不符合就走右下，回報錯誤 TS2322，程式還沒執行就發現問題。',
  floor: null,
  actors: [
    {
      id: "code",
      kind: "card",
      x: NODE.x,
      y: 48,
      w: 216,
      rows: 2,
      tint: "iris",
      text: { tag: "程式" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "start",
      kind: "arrow",
      x: NODE.x,
      y: 96,
      dx: 0,
      dy: 30,
      text: { t: "bun check 開始比對" },
      opacity: 0,
    },
    {
      id: "ask",
      kind: "node",
      x: NODE.x,
      y: NODE.y,
      r: 28,
      text: { t: "符合？" },
      opacity: 0,
      scale: 0.7,
    },
    {
      id: "value",
      kind: "pill",
      x: 136,
      y: 148,
      w: 84,
      tint: "gold",
      text: { t: '"three"' },
      opacity: 0,
    },
    {
      id: "value-type",
      kind: "label",
      x: 136,
      y: 178,
      size: 14,
      mono: true,
      text: { t: "string" },
      opacity: 0,
    },
    {
      id: "variable",
      kind: "pill",
      x: 346,
      y: 148,
      w: 118,
      tint: "foam",
      text: { t: "completedDays" },
      opacity: 0,
    },
    {
      id: "variable-type",
      kind: "label",
      x: 346,
      y: 178,
      size: 14,
      mono: true,
      text: { t: "number" },
      opacity: 0,
    },
    {
      id: "to-pass",
      kind: "arrow",
      x: NODE.x - 22,
      y: NODE.y + 20,
      dx: -80,
      dy: 50,
      opacity: 0,
    },
    {
      id: "pass-label",
      kind: "label",
      x: 172,
      y: 222,
      size: 13,
      anchor: "start",
      text: { t: "符合" },
      opacity: 0,
    },
    {
      id: "pass",
      kind: "box",
      icon: "check",
      x: 118,
      y: 262,
      w: 128,
      text: { t: "通過檢查" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-fail",
      kind: "arrow",
      x: NODE.x + 22,
      y: NODE.y + 20,
      dx: 80,
      dy: 50,
      opacity: 0,
    },
    {
      id: "fail-label",
      kind: "label",
      x: 308,
      y: 222,
      size: 13,
      anchor: "end",
      text: { t: "不符合" },
      opacity: 0,
    },
    {
      id: "fail",
      kind: "box",
      icon: "alert",
      x: 358,
      y: 262,
      w: 184,
      text: { t: "回報錯誤 TS2322" },
      opacity: 0,
      scale: 0.9,
    },
  ],
  beats: [
    {
      caption:
        '`completedDays` 用 `0` 宣告，是 `number`；現在把 `"three"` 指派給它。',
      changes: [
        { actor: "code", opacity: 1, scale: 1 },
        { actor: "code", text: { r1: "let completedDays = 0;" }, typing: true },
        {
          actor: "code",
          text: { r2: { text: 'completedDays = "three";', tone: "active" } },
          typing: true,
          at: 1400,
        },
      ],
    },
    {
      caption: "`bun check` 開始比對：值的型別，符合變數的型別嗎？",
      changes: [
        { actor: "start", opacity: 1, tone: "active" },
        { actor: "ask", opacity: 1, scale: 1 },
        { actor: "ask", pulse: true },
      ],
    },
    {
      caption: '值 `"three"` 的型別是 `string`，變數的型別是 `number`。',
      changes: [
        { actor: "start", tone: "none" },
        { actor: "value", opacity: 1, at: "with" },
        { actor: "value-type", opacity: 1 },
        { actor: "variable", opacity: 1, at: 700 },
        { actor: "variable-type", opacity: 1 },
      ],
    },
    {
      caption: "型別符合的話，就通過檢查。",
      changes: [
        { actor: "to-pass", opacity: 1 },
        { actor: "pass-label", opacity: 1, at: "with" },
        { actor: "pass", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "這裡不符合：`string` 放不進 `number`。",
      changes: [
        { actor: "pass", tone: "dim" },
        { actor: "to-pass", tone: "dim", at: "with" },
        {
          actor: "value-type",
          text: { t: { text: "string", tone: "error" } },
        },
        {
          actor: "variable-type",
          text: { t: { text: "number", tone: "error" } },
          at: "with",
        },
        { actor: "to-fail", opacity: 1, tone: "active" },
        { actor: "fail-label", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "回報錯誤 `TS2322`：程式還沒執行，就先發現了問題。",
      focus: ["to-fail", "fail"],
      changes: [
        { actor: "fail", opacity: 1, scale: 1, tone: "error" },
        { actor: "fail", pulse: true },
      ],
    },
  ],
};

export default scene;
