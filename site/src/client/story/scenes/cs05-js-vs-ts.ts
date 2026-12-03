// CS 05, 「型別：檢查的時機」: one line that multiplies 3 by the text "abc",
// down two roads. JavaScript runs it, gets NaN and carries on until the
// screen shows 「總價：NaN 元」; TypeScript checks the types first, reports
// the line before anything runs, and the fixed program runs correctly.
// The lesson does not show the fixed line, so it becomes plain grey lines.

import type { StoryScene } from "../types.ts";

const LINE = '3 * "abc"';

const scene: StoryScene = {
  id: "cs05-js-vs-ts",
  title: "同一行錯誤，兩種下場",
  alt: "上面是一行程式：3 乘以文字 abc。左邊的路是 JavaScript：直接執行，算出 NaN 繼續往下跑，錯的值一路傳到畫面上，顯示「總價：NaN 元」。右邊的路是 TypeScript：先檢查型別，程式還沒跑就報錯，指出是哪一行；改好再執行，程式正確執行。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "code",
      kind: "file",
      x: 240,
      y: 46,
      w: 150,
      rows: 1,
      text: { name: "一行程式", l1: LINE },
      opacity: 0,
      scale: 0.94,
    },
    { id: "squiggle", kind: "squiggle", x: 214, y: 68, w: 74, opacity: 0 },
    // The line once it is fixed: its code is not in the lesson.
    {
      id: "fixed",
      kind: "lines",
      x: 214,
      y: 59,
      w: 74,
      widths: [0.9],
      opacity: 0,
    },
    { id: "lens", kind: "lens", x: 196, y: 62, opacity: 0 },
    {
      id: "flaw",
      kind: "badge",
      glyph: "alert",
      x: 290,
      y: 60,
      opacity: 0,
      scale: 0.6,
    },
    // Left road: JavaScript.
    {
      id: "to-js",
      kind: "arrow",
      x: 180,
      y: 84,
      dx: -40,
      dy: 32,
      opacity: 0,
    },
    {
      id: "js-how",
      kind: "label",
      x: 152,
      y: 92,
      size: 13,
      anchor: "end",
      text: { t: "JavaScript：直接執行" },
      opacity: 0,
    },
    {
      id: "nan",
      kind: "cell",
      x: 128,
      y: 146,
      w: 72,
      tone: "error",
      text: { v: "NaN" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "to-screen",
      kind: "arrow",
      x: 128,
      y: 174,
      dx: 0,
      dy: 56,
      text: { t: "錯的值一路傳下去" },
      opacity: 0,
    },
    {
      id: "screen",
      kind: "card",
      x: 128,
      y: 268,
      w: 150,
      rows: 1,
      text: { tag: "畫面" },
      opacity: 0,
      scale: 0.94,
    },
    // Right road: TypeScript.
    {
      id: "to-ts",
      kind: "arrow",
      x: 300,
      y: 84,
      dx: 40,
      dy: 32,
      opacity: 0,
    },
    {
      id: "ts-how",
      kind: "label",
      x: 328,
      y: 92,
      size: 13,
      anchor: "start",
      text: { t: "TypeScript：先檢查型別" },
      opacity: 0,
    },
    {
      id: "report",
      kind: "box",
      icon: "alert",
      x: 352,
      y: 146,
      w: 150,
      text: { t: "執行前就報錯" },
      opacity: 0,
    },
    {
      id: "to-ok",
      kind: "arrow",
      x: 352,
      y: 174,
      dx: 0,
      dy: 56,
      text: { t: "改好再執行" },
      opacity: 0,
    },
    {
      id: "ok",
      kind: "box",
      icon: "check",
      x: 352,
      y: 264,
      w: 150,
      tone: "ok",
      text: { t: "程式正確執行" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: '一行程式：3 乘以文字 `"abc"`。數字乘以文字沒有意義。',
      changes: [{ actor: "code", opacity: 1, scale: 1 }],
    },
    {
      caption: "JavaScript 直接執行：不報錯，算出 `NaN`，繼續往下跑。",
      changes: [
        { actor: "to-js", opacity: 1, tone: "active" },
        { actor: "js-how", opacity: 1, at: "with" },
        { actor: "nan", opacity: 1, scale: 1 },
        { actor: "to-js", tone: "none", at: "with" },
      ],
    },
    {
      caption: "錯的值一路傳下去，畫面顯示「總價：NaN 元」。",
      changes: [
        { actor: "to-screen", opacity: 1, tone: "active" },
        { actor: "screen", opacity: 1, scale: 1 },
        {
          actor: "screen",
          text: { r1: { text: "總價：NaN 元", tone: "error" } },
          typing: true,
        },
        { actor: "to-screen", tone: "none", at: "with" },
      ],
    },
    {
      caption: "TypeScript 先檢查型別：程式還沒跑就報錯，指出是哪一行。",
      focus: ["code", "report"],
      changes: [
        { actor: "to-ts", opacity: 1, tone: "active" },
        { actor: "ts-how", opacity: 1, at: "with" },
        { actor: "lens", opacity: 1 },
        { actor: "lens", x: 262, dur: 1000 },
        { actor: "lens", opacity: 0 },
        {
          actor: "code",
          text: { l1: { text: LINE, tone: "error" } },
          at: "with",
        },
        { actor: "squiggle", opacity: 1, at: "with" },
        { actor: "flaw", opacity: 1, scale: 1, at: "with" },
        { actor: "report", opacity: 1 },
        { actor: "report", tone: "error", pulse: true },
        { actor: "to-ts", tone: "none", at: "with" },
      ],
    },
    {
      caption: "照著錯誤訊息把那一行改好，再執行。",
      changes: [
        { actor: "squiggle", opacity: 0 },
        { actor: "flaw", opacity: 0, scale: 0.6, at: "with" },
        { actor: "code", text: { l1: "" }, at: "with" },
        { actor: "fixed", opacity: 1 },
        { actor: "report", tone: "dim", at: "with" },
        { actor: "to-ok", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "程式正確執行：靜態型別把錯誤攔在執行之前。",
      changes: [
        { actor: "to-ok", tone: "none" },
        { actor: "ok", opacity: 1, at: "with" },
        { actor: "ok", pulse: true },
      ],
    },
  ],
};

export default scene;
