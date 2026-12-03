// CS 02, 「亂碼：用錯規則讀回來」: one file saved in UTF-8 holding 「你好」,
// six bytes E4 BD A0 E5 A5 BD. Read with UTF-8, three bytes become one
// character and the screen shows 你好. Read with Big5, two bytes at a time
// are looked up in Big5's own table and the screen shows 雿惩末.

import type { StoryScene } from "../types.ts";

const BYTES = ["E4", "BD", "A0", "E5", "A5", "BD"] as const;
const ROW = 170;
const LEFT_X = [40, 74, 108, 142, 176, 210] as const;
const RIGHT_X = [270, 304, 338, 372, 406, 440] as const;
const CHAR_Y = 216;
const SHOW_Y = 250;
const NOTE_Y = 282;

type Actor = StoryScene["actors"][number];

/** One row of the file's six bytes, hidden until a beat reads them. */
function byteRow(prefix: string, xs: readonly number[]): Actor[] {
  return BYTES.map((value, index) => ({
    id: `${prefix}${index + 1}`,
    kind: "cell",
    x: xs[index] ?? 0,
    y: ROW - 10,
    w: 32,
    tint: "gold",
    text: { v: value },
    opacity: 0,
  }));
}

/** A highlighter behind the bytes one character is read from. */
function group(id: string, x: number, w: number, tint: "foam" | "love"): Actor {
  return { id, kind: "bar", x, y: ROW, w, h: 52, tint, opacity: 0 };
}

/** The character a group of bytes was read as. */
function glyph(id: string, x: number, text: string, ok: boolean): Actor {
  return {
    id,
    kind: "label",
    x,
    y: CHAR_Y,
    size: 16,
    mono: true,
    text: { t: { text, tone: ok ? "ok" : "error" } },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs02-mojibake",
  title: "同一個檔案，兩種讀法",
  alt: "上面是一個用 UTF-8 存的檔案，內容是「你好」，存成 E4 BD A0 E5 A5 BD 六個位元組。左邊用 UTF-8 讀：三個位元組一組，讀出「你」「好」，顯示你好，規則對了。右邊用 Big5 讀：兩個位元組一組，讀出「雿」「惩」「末」，顯示雿惩末，規則錯了，變成亂碼。",
  floor: null,
  actors: [
    {
      id: "file",
      kind: "file",
      x: 240,
      y: 52,
      w: 220,
      rows: 2,
      text: { name: "用 UTF-8 存的檔案" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-utf8",
      kind: "arrow",
      x: 180,
      y: 102,
      dx: -55,
      dy: 40,
      opacity: 0,
    },
    // The slanted arrows' own labels would sit on the line, so these two
    // labels stand beside the arrows instead.
    {
      id: "utf8-label",
      kind: "label",
      x: 136,
      y: 122,
      size: 13,
      anchor: "end",
      text: { t: "用 UTF-8 讀" },
      opacity: 0,
    },
    {
      id: "a-big5",
      kind: "arrow",
      x: 300,
      y: 102,
      dx: 55,
      dy: 40,
      opacity: 0,
    },
    {
      id: "big5-label",
      kind: "label",
      x: 344,
      y: 122,
      size: 13,
      anchor: "start",
      text: { t: "用 Big5 讀" },
      opacity: 0,
    },
    group("left-1", 74, 100, "foam"),
    group("left-2", 176, 100, "foam"),
    group("right-1", 287, 66, "love"),
    group("right-2", 355, 66, "love"),
    group("right-3", 423, 66, "love"),
    ...byteRow("l", LEFT_X),
    ...byteRow("r", RIGHT_X),
    glyph("ni", 74, "你", true),
    glyph("hao", 176, "好", true),
    glyph("bad-1", 287, "雿", false),
    glyph("bad-2", 355, "惩", false),
    glyph("bad-3", 423, "末", false),
    {
      id: "show-ok",
      kind: "pill",
      x: 115,
      y: SHOW_Y,
      w: 110,
      tint: "foam",
      text: { t: "顯示：你好" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "check",
      kind: "badge",
      glyph: "check",
      x: 190,
      y: SHOW_Y,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "note-ok",
      kind: "label",
      x: 115,
      y: NOTE_Y,
      size: 13,
      text: { t: "規則對了" },
      opacity: 0,
    },
    {
      id: "show-bad",
      kind: "pill",
      x: 345,
      y: SHOW_Y,
      w: 120,
      tint: "love",
      text: { t: "顯示：雿惩末" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "cross",
      kind: "badge",
      glyph: "cross",
      x: 424,
      y: SHOW_Y,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "note-bad",
      kind: "label",
      x: 345,
      y: NOTE_Y,
      size: 13,
      text: { t: "規則錯了，變成亂碼" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "這個檔案用 UTF-8 存「你好」：`E4 BD A0 E5 A5 BD` 六個位元組。",
      changes: [
        { actor: "file", opacity: 1, scale: 1 },
        { actor: "file", text: { l1: "內容：你好" } },
        {
          actor: "file",
          text: { l2: "E4 BD A0 E5 A5 BD" },
          typing: true,
          at: 700,
        },
      ],
    },
    {
      caption: "用 UTF-8 讀：三個位元組換回一個字，得到「你」「好」。",
      changes: [
        { actor: "a-utf8", opacity: 1, tone: "active" },
        { actor: "utf8-label", opacity: 1, at: "with" },
        ...LEFT_X.map((_, index) => ({
          actor: `l${index + 1}`,
          y: ROW,
          opacity: 1,
          dur: 300,
          at: 300 + index * 90,
        })),
        { actor: "left-1", opacity: 1, at: 1300 },
        { actor: "ni", opacity: 1, at: "with" },
        { actor: "left-2", opacity: 1, at: 1700 },
        { actor: "hao", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "畫面顯示「你好」：存和讀用同一套規則，規則對了。",
      changes: [
        { actor: "a-utf8", tone: "none" },
        { actor: "show-ok", opacity: 1, scale: 1, at: "with" },
        { actor: "check", opacity: 1, scale: 1 },
        { actor: "note-ok", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "改用 Big5 讀：Big5 會兩個兩個位元組去查自己的表。",
      changes: [
        { actor: "a-big5", opacity: 1, tone: "active" },
        { actor: "big5-label", opacity: 1, at: "with" },
        ...RIGHT_X.map((_, index) => ({
          actor: `r${index + 1}`,
          y: ROW,
          opacity: 1,
          dur: 300,
          at: 300 + index * 90,
        })),
        { actor: "right-1", opacity: 1, at: 1300 },
        { actor: "bad-1", opacity: 1, at: "with" },
        { actor: "right-2", opacity: 1, at: 1600 },
        { actor: "bad-2", opacity: 1, at: "with" },
        { actor: "right-3", opacity: 1, at: 1900 },
        { actor: "bad-3", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "查到的是完全不相干的字：規則錯了，變成亂碼。",
      changes: [
        { actor: "a-big5", tone: "none" },
        { actor: "show-bad", opacity: 1, scale: 1, at: "with" },
        { actor: "cross", opacity: 1, scale: 1 },
        { actor: "note-bad", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "現在的規則很簡單：新的檔案一律用 UTF-8。",
      focus: ["file"],
      changes: [
        { actor: "file", pulse: true },
        {
          actor: "file",
          text: { name: { text: "用 UTF-8 存的檔案", tone: "ok" } },
        },
      ],
    },
  ],
};

export default scene;
