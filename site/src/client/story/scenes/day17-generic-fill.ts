// Day 17, 「泛型函式：把型別也變成參數」: one declaration of
// `firstItem<TItem>`, called twice. Each call's argument fills the blank
// `TItem` (number, then string), and the return type follows it. The calls
// are the lesson's own examples.

import type { StoryScene } from "../types.ts";

const LEFT = 120;
const RIGHT = 360;

const scene: StoryScene = {
  id: "day17-generic-fill",
  title: "同一個宣告，空格各自填",
  alt: '上方是只宣告一次的 firstItem<TItem>(items: TItem[])。左邊呼叫 firstItem([10, 20, 30])，引數是 number[]，推論出 TItem = number，回傳型別是 number | undefined；右邊呼叫 firstItem(["買牛奶"])，引數是 string[]，推論出 TItem = string，回傳型別是 string | undefined。',
  floor: null,
  actors: [
    {
      id: "declare",
      kind: "card",
      x: 240,
      y: 40,
      w: 284,
      rows: 1,
      tint: "iris",
      text: { tag: "宣告一次" },
      opacity: 0,
      scale: 0.94,
    },
    // First call: numbers.
    {
      id: "to-call-1",
      kind: "arrow",
      x: 180,
      y: 74,
      dx: -50,
      dy: 30,
      opacity: 0,
    },
    {
      id: "call-1",
      kind: "pill",
      x: LEFT,
      y: 120,
      w: 196,
      tint: "foam",
      text: { t: "firstItem([10, 20, 30])" },
      opacity: 0,
    },
    {
      id: "to-infer-1",
      kind: "arrow",
      x: LEFT,
      y: 136,
      dx: 0,
      dy: 38,
      text: { t: "number[]" },
      opacity: 0,
    },
    {
      id: "infer-1",
      kind: "pill",
      x: LEFT,
      y: 190,
      w: 136,
      tint: "gold",
      text: { t: "TItem = ?" },
      opacity: 0,
    },
    {
      id: "to-return-1",
      kind: "arrow",
      x: LEFT,
      y: 206,
      dx: 0,
      dy: 38,
      text: { t: "回傳型別" },
      opacity: 0,
    },
    {
      id: "return-1",
      kind: "pill",
      x: LEFT,
      y: 260,
      w: 164,
      tint: "pine",
      text: { t: "number | undefined" },
      opacity: 0,
    },
    // Second call: text.
    {
      id: "to-call-2",
      kind: "arrow",
      x: 300,
      y: 74,
      dx: 50,
      dy: 30,
      opacity: 0,
    },
    {
      id: "call-2",
      kind: "pill",
      x: RIGHT,
      y: 120,
      w: 172,
      tint: "foam",
      text: { t: 'firstItem(["買牛奶"])' },
      opacity: 0,
    },
    {
      id: "to-infer-2",
      kind: "arrow",
      x: RIGHT,
      y: 136,
      dx: 0,
      dy: 38,
      text: { t: "string[]" },
      opacity: 0,
    },
    {
      id: "infer-2",
      kind: "pill",
      x: RIGHT,
      y: 190,
      w: 136,
      tint: "gold",
      text: { t: "TItem = ?" },
      opacity: 0,
    },
    {
      id: "to-return-2",
      kind: "arrow",
      x: RIGHT,
      y: 206,
      dx: 0,
      dy: 38,
      text: { t: "回傳型別" },
      opacity: 0,
    },
    {
      id: "return-2",
      kind: "pill",
      x: RIGHT,
      y: 260,
      w: 164,
      tint: "pine",
      text: { t: "string | undefined" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "`firstItem<TItem>` 只宣告一次，`TItem` 是一個還沒填的空格。",
      changes: [
        { actor: "declare", opacity: 1, scale: 1 },
        {
          actor: "declare",
          text: { r1: "firstItem<TItem>(items: TItem[])" },
          typing: true,
        },
      ],
    },
    {
      caption: "第一次呼叫：`firstItem([10, 20, 30])`。",
      changes: [
        { actor: "to-call-1", opacity: 1 },
        { actor: "call-1", opacity: 1 },
      ],
    },
    {
      caption: "引數是 `number[]`，TypeScript 推論出 `TItem = number`。",
      changes: [
        { actor: "to-infer-1", opacity: 1 },
        { actor: "infer-1", opacity: 1 },
        {
          actor: "infer-1",
          text: { t: { text: "TItem = number", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "回傳型別跟著變成 `number | undefined`。",
      changes: [
        { actor: "to-return-1", opacity: 1 },
        { actor: "return-1", opacity: 1 },
        { actor: "return-1", pulse: true },
      ],
    },
    {
      caption: '第二次呼叫同一個宣告：`firstItem(["買牛奶"])`。',
      changes: [
        { actor: "to-call-2", opacity: 1 },
        { actor: "call-2", opacity: 1 },
      ],
    },
    {
      caption: "引數是 `string[]`，這次推論出 `TItem = string`。",
      changes: [
        { actor: "to-infer-2", opacity: 1 },
        { actor: "infer-2", opacity: 1 },
        {
          actor: "infer-2",
          text: { t: { text: "TItem = string", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "回傳型別是 `string | undefined`：泛型把型別從輸入帶到輸出。",
      changes: [
        { actor: "to-return-2", opacity: 1 },
        { actor: "return-2", opacity: 1 },
        { actor: "return-2", pulse: true },
      ],
    },
  ],
};

export default scene;
