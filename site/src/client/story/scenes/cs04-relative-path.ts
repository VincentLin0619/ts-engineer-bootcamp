// CS 04, 「檔案系統與路徑」: the relative path ../Downloads/photo.jpg walked
// one piece at a time from /Users/amy/Desktop: `..` goes up one level to
// /Users/amy, `Downloads` goes down into /Users/amy/Downloads, `photo.jpg`
// opens the file. The relative path grows at the bottom as each step is taken.

import type { StoryScene } from "../types.ts";

const PATH_Y = 272;

const scene: StoryScene = {
  id: "cs04-relative-path",
  title: "從 Desktop 走到 photo.jpg",
  alt: "左邊是現在所在的 /Users/amy/Desktop。寫 .. 往上一層到 /Users/amy，寫 Downloads 往下進入 /Users/amy/Downloads，寫 photo.jpg 打開檔案 /Users/amy/Downloads/photo.jpg。下方的相對路徑一段一段長成 ../Downloads/photo.jpg。",
  floor: null,
  actors: [
    {
      id: "here",
      kind: "label",
      x: 100,
      y: 120,
      size: 13,
      text: { t: "現在在" },
      opacity: 0,
    },
    {
      id: "desktop",
      kind: "pill",
      x: 100,
      y: 150,
      w: 152,
      tint: "gold",
      text: { t: "/Users/amy/Desktop" },
      opacity: 0,
    },
    {
      id: "up",
      kind: "arrow",
      x: 130,
      y: 134,
      dx: 62,
      dy: -72,
      opacity: 0,
    },
    {
      id: "up-note",
      kind: "label",
      x: 152,
      y: 90,
      size: 13,
      anchor: "end",
      text: { t: "..：往上一層" },
      opacity: 0,
    },
    {
      id: "amy",
      kind: "pill",
      x: 240,
      y: 44,
      w: 92,
      tint: "gold",
      text: { t: "/Users/amy" },
      opacity: 0,
    },
    {
      id: "down",
      kind: "arrow",
      x: 288,
      y: 62,
      dx: 62,
      dy: 72,
      opacity: 0,
    },
    {
      id: "down-note",
      kind: "label",
      x: 336,
      y: 90,
      size: 13,
      anchor: "start",
      text: { t: "Downloads：往下進入" },
      opacity: 0,
    },
    {
      id: "downloads",
      kind: "pill",
      x: 370,
      y: 150,
      w: 168,
      tint: "gold",
      text: { t: "/Users/amy/Downloads" },
      opacity: 0,
    },
    {
      id: "open",
      kind: "arrow",
      x: 370,
      y: 165,
      dx: 0,
      dy: 44,
      text: { t: "photo.jpg：打開檔案" },
      opacity: 0,
    },
    {
      id: "photo",
      kind: "pill",
      x: 340,
      y: 226,
      w: 246,
      tint: "foam",
      text: { t: "/Users/amy/Downloads/photo.jpg" },
      opacity: 0,
    },
    // The relative path, growing one piece per step.
    {
      id: "path-tag",
      kind: "label",
      x: 136,
      y: PATH_Y,
      size: 13,
      anchor: "end",
      text: { t: "相對路徑" },
      opacity: 0,
    },
    {
      id: "path",
      kind: "label",
      x: 144,
      y: PATH_Y,
      size: 15,
      anchor: "start",
      mono: true,
    },
  ],
  beats: [
    {
      caption:
        "現在在 `/Users/amy/Desktop`，要去打開 Downloads 裡的 photo.jpg。",
      changes: [
        { actor: "desktop", opacity: 1, tone: "active" },
        { actor: "here", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "`..` 代表上一層：從 Desktop 往上，到了 `/Users/amy`。",
      changes: [
        { actor: "desktop", tone: "dim" },
        { actor: "here", opacity: 0, at: "with" },
        { actor: "up", opacity: 1, at: "with" },
        { actor: "up-note", opacity: 1, at: "with" },
        { actor: "amy", opacity: 1, tone: "active" },
        { actor: "path-tag", opacity: 1, at: "with" },
        { actor: "path", text: { t: ".." }, typing: true },
      ],
    },
    {
      caption: "寫 `Downloads`：往下進入，到了 `/Users/amy/Downloads`。",
      changes: [
        { actor: "amy", tone: "dim" },
        { actor: "down", opacity: 1, at: "with" },
        { actor: "down-note", opacity: 1, at: "with" },
        { actor: "downloads", opacity: 1, tone: "active" },
        { actor: "path", text: { t: "../Downloads" }, typing: true },
      ],
    },
    {
      caption: "寫 `photo.jpg`：打開檔案。每一段之間用 `/` 隔開。",
      changes: [
        { actor: "downloads", tone: "dim" },
        { actor: "open", opacity: 1, at: "with" },
        { actor: "photo", opacity: 1, tone: "active" },
        { actor: "path", text: { t: "../Downloads/photo.jpg" }, typing: true },
      ],
    },
    {
      caption: "所以從 Desktop 出發，`../Downloads/photo.jpg` 就指到這個檔案。",
      changes: [
        {
          actor: "path",
          text: { t: { text: "../Downloads/photo.jpg", tone: "ok" } },
        },
        { actor: "photo", tone: "ok", at: "with" },
        { actor: "path", pulse: true },
        { actor: "photo", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
