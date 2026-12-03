// CS 08, 「一層包一層的資料：資料夾樹」: amy's home folder, grown one level
// at a time. Each card is a folder with the sizes of its files in KB; the
// arrows mean 「裡面有」. At the end `countFolders(amy)` counts every
// folder at any depth: 6.

import type { StoryScene } from "../types.ts";

const W = 112;
const ROW = [44, 140, 236, 326] as const;
const COL = { left: 96, middle: 240, right: 384 } as const;

const scene: StoryScene = {
  id: "cs08-folder-tree",
  title: "一層包一層的資料夾",
  alt: "amy 的家目錄長成一棵樹：amy 沒有檔案，裡面有 Desktop（4、12）、Downloads（2400）和 Documents（沒有檔案）；Documents 裡面有 taxes（180、95），taxes 裡面又有 receipts（30、30、30）。countFolders(amy) 數出 6 個資料夾。",
  height: 360,
  floor: null,
  actors: [
    {
      id: "amy",
      kind: "card",
      x: COL.middle,
      y: ROW[0],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "amy", r1: { text: "沒有檔案", tone: "dim" } },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-desktop",
      kind: "arrow",
      x: COL.middle - 40,
      y: ROW[0] + 32,
      dx: -80,
      dy: 32,
      opacity: 0,
    },
    // The slanted arrows' labels stand outside them, clear of the lines; the
    // middle arrow means the same and goes without one.
    {
      id: "in-desktop",
      kind: "label",
      x: 150,
      y: 82,
      size: 13,
      anchor: "end",
      text: { t: "裡面有" },
      opacity: 0,
    },
    {
      id: "to-downloads",
      kind: "arrow",
      x: COL.middle,
      y: ROW[0] + 32,
      dx: 0,
      dy: 32,
      opacity: 0,
    },
    {
      id: "to-documents",
      kind: "arrow",
      x: COL.middle + 40,
      y: ROW[0] + 32,
      dx: 80,
      dy: 32,
      opacity: 0,
    },
    {
      id: "in-documents",
      kind: "label",
      x: 330,
      y: 82,
      size: 13,
      anchor: "start",
      text: { t: "裡面有" },
      opacity: 0,
    },
    {
      id: "desktop",
      kind: "card",
      x: COL.left,
      y: ROW[1],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "Desktop", r1: "4、12" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "downloads",
      kind: "card",
      x: COL.middle,
      y: ROW[1],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "Downloads", r1: "2400" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "documents",
      kind: "card",
      x: COL.right,
      y: ROW[1],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "Documents", r1: { text: "沒有檔案", tone: "dim" } },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-taxes",
      kind: "arrow",
      x: COL.right,
      y: ROW[1] + 32,
      dx: 0,
      dy: 32,
      text: { t: "裡面有" },
      opacity: 0,
    },
    {
      id: "taxes",
      kind: "card",
      x: COL.right,
      y: ROW[2],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "taxes", r1: "180、95" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-receipts",
      kind: "arrow",
      x: COL.right,
      y: ROW[2] + 32,
      dx: 0,
      dy: ROW[3] - ROW[2] - 64,
      text: { t: "裡面有" },
      opacity: 0,
    },
    {
      id: "receipts",
      kind: "card",
      x: COL.right,
      y: ROW[3],
      w: W,
      tint: "gold",
      rows: 1,
      text: { tag: "receipts", r1: "30、30、30" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "total",
      kind: "pill",
      x: 120,
      y: 250,
      w: 120,
      tint: "pine",
      text: { t: "共 6 個資料夾" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "這是 amy 的家目錄。最上面是 amy 資料夾，它自己沒有檔案。",
      changes: [{ actor: "amy", opacity: 1, scale: 1 }],
    },
    {
      caption: "amy 裡面有 Desktop（檔案 4、12 KB）和 Downloads（2400 KB）。",
      changes: [
        { actor: "to-desktop", opacity: 1 },
        { actor: "in-desktop", opacity: 1, at: "with" },
        { actor: "desktop", opacity: 1, scale: 1 },
        { actor: "to-downloads", opacity: 1, at: 300 },
        { actor: "downloads", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "amy 裡面還有 Documents：它沒有檔案，但裡面還有資料夾。",
      changes: [
        { actor: "to-documents", opacity: 1 },
        { actor: "in-documents", opacity: 1, at: "with" },
        { actor: "documents", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "Documents 裡面有 taxes，裡面是 180、95 KB 兩個檔案。",
      changes: [
        { actor: "to-taxes", opacity: 1 },
        { actor: "taxes", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "taxes 裡面又有 receipts：一層包一層，事先不知道有幾層。",
      changes: [
        { actor: "to-receipts", opacity: 1 },
        { actor: "receipts", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "`countFolders(amy)` 每個資料夾算 1，裡面的交給同一個函式：結果是 `6`。",
      focus: ["amy", "total"],
      changes: [
        { actor: "amy", tone: "ok" },
        { actor: "desktop", tone: "ok", at: 250 },
        { actor: "downloads", tone: "ok", at: 500 },
        { actor: "documents", tone: "ok", at: 750 },
        { actor: "taxes", tone: "ok", at: 1000 },
        { actor: "receipts", tone: "ok", at: 1250 },
        { actor: "total", opacity: 1, at: 1500 },
        { actor: "total", pulse: true },
      ],
    },
  ],
};

export default scene;
