// CS 02, 「文字：每個字都有一個編號」: what happens when you type 「中」 and
// save it. Unicode gives the character its number, U+4E2D; UTF-8 turns the
// number into three bytes, E4 B8 AD; the bytes are written to a file on the
// SSD. Three bytes is why the last lesson said a Chinese character is ~3 B.

import type { StoryScene } from "../types.ts";

const ROW = 120;
const BYTES = ["E4", "B8", "AD"] as const;
const BYTE_X = [346, 390, 434] as const;
// The file sits under the middle byte.
const FILE_X = 390;

const scene: StoryScene = {
  id: "cs02-utf8-save",
  title: "一個字怎麼變成檔案裡的位元組",
  alt: "左下是你的筆電，打出一個字「中」。箭頭「查 Unicode」指到編號 U+4E2D，箭頭「UTF-8 規則」指到三個位元組 E4、B8、AD，再往下一條「寫進檔案」的箭頭指到一個檔案，檔案存在 SSD 裡，標著 3 B。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "laptop",
      kind: "laptop",
      x: 64,
      y: 228,
      w: 84,
      text: { label: "你" },
    },
    {
      id: "char",
      kind: "cell",
      x: 64,
      y: 222,
      w: 50,
      text: { v: "中" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "a-table",
      kind: "arrow",
      x: 94,
      y: ROW,
      dx: 66,
      dy: 0,
      text: { t: "查 Unicode" },
      opacity: 0,
    },
    {
      id: "code",
      kind: "pill",
      x: 206,
      y: ROW,
      w: 80,
      text: { t: "U+4E2D" },
      opacity: 0,
      scale: 0.8,
    },
    {
      id: "a-utf8",
      kind: "arrow",
      x: 252,
      y: ROW,
      dx: 64,
      dy: 0,
      text: { t: "UTF-8 規則" },
      opacity: 0,
    },
    ...BYTES.map((value, index): StoryScene["actors"][number] => ({
      id: `byte${index + 1}`,
      kind: "cell",
      x: BYTE_X[index] ?? 0,
      y: ROW,
      w: 40,
      tint: "gold",
      text: { v: value },
      opacity: 0,
      scale: 0.8,
    })),
    {
      id: "a-write",
      kind: "arrow",
      x: FILE_X,
      y: 150,
      dx: 0,
      dy: 50,
      text: { t: "寫進檔案" },
      opacity: 0,
    },
    {
      id: "file",
      kind: "file",
      x: FILE_X,
      y: 240,
      w: 150,
      rows: 1,
      text: { name: "檔案" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "ssd",
      kind: "label",
      x: FILE_X,
      y: 298,
      size: 14,
      text: { t: "存在 SSD 裡" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "你打了一個字「中」。電腦只能存數字，得先替它找到編號。",
      changes: [
        { actor: "laptop", pulse: true },
        { actor: "char", opacity: 1, dur: 200 },
        { actor: "char", y: ROW, scale: 1, dur: 700 },
      ],
    },
    {
      caption: "查 Unicode 對照表：「中」的編號是 `U+4E2D`。",
      changes: [
        { actor: "a-table", opacity: 1 },
        { actor: "code", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "用 UTF-8 規則把編號換成位元組：`E4 B8 AD`，三個位元組。",
      changes: [
        { actor: "a-utf8", opacity: 1 },
        { actor: "byte1", opacity: 1, scale: 1, dur: 280 },
        { actor: "byte2", opacity: 1, scale: 1, dur: 280, at: 560 },
        { actor: "byte3", opacity: 1, scale: 1, dur: 280, at: 840 },
      ],
    },
    {
      caption: "把這三個位元組寫進檔案，檔案存在 SSD 裡。",
      changes: [
        { actor: "a-write", opacity: 1 },
        { actor: "file", opacity: 1, scale: 1 },
        { actor: "file", text: { l1: "E4 B8 AD" }, typing: true },
        { actor: "ssd", opacity: 1 },
      ],
    },
    {
      caption: "一般的中文字是 3 個位元組，所以一個中文字約 3 B。",
      changes: [
        { actor: "byte1", pulse: true },
        { actor: "byte2", pulse: true, at: "with" },
        { actor: "byte3", pulse: true, at: "with" },
        { actor: "file", text: { badge: { text: "3 B", tone: "ok" } } },
      ],
    },
  ],
};

export default scene;
