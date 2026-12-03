// Day 02, 「型別縮小：先檢查，再使用」: the flow of
// `if (note !== undefined) { ... }`. Built up one step at a time: the type
// `string | undefined`, the check, the narrowed `string` inside the braces,
// the skipped braces, and both roads meeting again after the braces.

import type { StoryScene } from "../types.ts";

// Left column (the check holds) and right column (it does not).
const YES = 150;
const NO = 340;

const scene: StoryScene = {
  id: "day02-narrowing",
  title: "型別縮小：先檢查，再使用",
  alt: "最上面是 note 的型別 string | undefined。往下是 if 檢查 note !== undefined。成立的話走左邊：進入大括號，note 縮小成 string，可以放心使用 note.length。不成立的話走右邊：跳過大括號。兩條路最後都接到「繼續執行後面的程式」。",
  height: 340,
  floor: null,
  actors: [
    {
      id: "before",
      kind: "pill",
      x: 240,
      y: 28,
      w: 200,
      text: { t: "note: string | undefined" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-check",
      kind: "arrow",
      x: 240,
      y: 46,
      dx: 0,
      dy: 24,
      text: { t: "先用 if 檢查" },
      opacity: 0,
    },
    {
      id: "check",
      kind: "box",
      icon: "branch",
      x: 240,
      y: 98,
      w: 220,
      text: { t: "note !== undefined？" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-inside",
      kind: "arrow",
      x: YES,
      y: 126,
      dx: 0,
      dy: 46,
      text: { t: "成立" },
      opacity: 0,
    },
    {
      id: "inside",
      kind: "pill",
      x: YES,
      y: 200,
      w: 110,
      tint: "foam",
      text: { t: "note: string" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-use",
      kind: "arrow",
      x: YES,
      y: 218,
      dx: 0,
      dy: 54,
      text: { t: "放心使用" },
      opacity: 0,
    },
    {
      id: "use",
      kind: "box",
      icon: "check",
      x: 110,
      y: 300,
      w: 150,
      text: { t: "note.length" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "to-skip",
      kind: "arrow",
      x: NO,
      y: 126,
      dx: 0,
      dy: 46,
      text: { t: "不成立" },
      opacity: 0,
    },
    {
      id: "skip",
      kind: "box",
      icon: "contract",
      x: NO,
      y: 200,
      w: 150,
      text: { t: "跳過大括號" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "braces-end",
      kind: "arrow",
      x: 190,
      y: 300,
      dx: 76,
      dy: 0,
      text: { t: "大括號結束" },
      opacity: 0,
    },
    {
      id: "go-on",
      kind: "arrow",
      x: NO,
      y: 228,
      dx: 0,
      dy: 44,
      text: { t: "往下走" },
      opacity: 0,
    },
    {
      id: "after",
      kind: "box",
      icon: "gear",
      x: 372,
      y: 300,
      w: 200,
      text: { t: "繼續執行後面的程式" },
      opacity: 0,
      scale: 0.9,
    },
  ],
  beats: [
    {
      caption: "`note` 的型別是 `string | undefined`：有可能沒有值。",
      changes: [{ actor: "before", opacity: 1, scale: 1 }],
    },
    {
      caption: "先用 `if` 檢查：`note !== undefined` 成立嗎？",
      changes: [
        { actor: "to-check", opacity: 1, tone: "active" },
        { actor: "check", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "成立就進入大括號，`note` 的型別縮小成 `string`。",
      changes: [
        { actor: "to-check", tone: "none" },
        { actor: "to-inside", opacity: 1, tone: "active", at: "with" },
        { actor: "inside", opacity: 1, scale: 1, tone: "ok" },
      ],
    },
    {
      caption: "在大括號裡，可以放心、安全地使用 `note.length`。",
      changes: [
        { actor: "to-inside", tone: "none" },
        { actor: "to-use", opacity: 1, tone: "active", at: "with" },
        { actor: "use", opacity: 1, scale: 1, tone: "ok" },
      ],
    },
    {
      caption: "不成立就跳過大括號，不會碰到 `undefined`。",
      focus: ["to-skip", "skip"],
      changes: [
        { actor: "to-use", tone: "none" },
        { actor: "to-skip", opacity: 1, tone: "active", at: "with" },
        { actor: "skip", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "大括號結束後，兩條路都繼續執行後面的程式。",
      changes: [
        { actor: "to-skip", tone: "none" },
        { actor: "braces-end", opacity: 1, tone: "active", at: "with" },
        { actor: "go-on", opacity: 1, tone: "active", at: "with" },
        { actor: "after", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
