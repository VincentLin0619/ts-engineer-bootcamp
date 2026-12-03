// CS 06, 「打開這門課」: the five commands from opening the terminal to
// Day 01. Each beat types one command; below the terminal you see where you
// stand (the highlighted folder) and what the command made: the course
// folder on the desktop, the checking tools, and the browser with the local
// study mode open. The URL line is the one the lesson says the terminal
// prints.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "cs06-open-course",
  title: "打開這門課",
  alt: "上面是終端機，一行一行打指令。cd ~/Desktop 站到桌面；git clone 之後桌面多了課程資料夾；cd ts-engineer-bootcamp 站進課程資料夾；bun install 下載課程用的檢查工具；bun run study 讓瀏覽器打開學習模式；最後點 Day 01，開始上課。",
  floor: null,
  actors: [
    {
      id: "term",
      kind: "terminal",
      x: 240,
      y: 56,
      w: 300,
      rows: 2,
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "desk",
      kind: "box",
      icon: "file",
      x: 166,
      y: 150,
      w: 112,
      text: { t: "桌面" },
      opacity: 0,
    },
    // The course folder sits on the desktop.
    {
      id: "inside",
      kind: "wire",
      x: 222,
      y: 150,
      dx: 18,
      dy: 0,
      opacity: 0,
    },
    {
      id: "course",
      kind: "box",
      icon: "file",
      x: 316,
      y: 150,
      w: 150,
      text: { t: "課程資料夾" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "tools-in",
      kind: "wire",
      x: 316,
      y: 174,
      dx: 0,
      dy: 30,
      opacity: 0,
    },
    {
      id: "tools",
      kind: "box",
      icon: "check",
      x: 316,
      y: 228,
      w: 124,
      text: { t: "檢查工具" },
      opacity: 0,
      scale: 0.9,
    },
    {
      id: "browser",
      kind: "laptop",
      x: 150,
      y: 228,
      w: 100,
      text: { label: "瀏覽器" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "mode",
      kind: "label",
      x: 150,
      y: 216,
      size: 13,
      text: { t: "學習模式" },
      opacity: 0,
    },
    {
      id: "day01",
      kind: "pill",
      x: 150,
      y: 240,
      w: 66,
      text: { t: "Day 01" },
      opacity: 0,
    },
    {
      id: "start",
      kind: "badge",
      glyph: "check",
      x: 200,
      y: 198,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "打開終端機，打 `cd ~/Desktop`：站到桌面。",
      changes: [
        { actor: "term", opacity: 1, scale: 1 },
        { actor: "term", text: { l1: "% cd ~/Desktop" }, typing: true },
        { actor: "desk", opacity: 1 },
        { actor: "desk", tone: "active" },
      ],
    },
    {
      caption: "`git clone` 把課程下載下來：桌面多了課程資料夾。",
      changes: [
        { actor: "term", text: { l1: "% git clone 課程網址" }, typing: true },
        { actor: "inside", opacity: 1 },
        { actor: "course", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "`cd ts-engineer-bootcamp`：站進課程資料夾裡。",
      changes: [
        {
          actor: "term",
          text: { l1: "% cd ts-engineer-bootcamp" },
          typing: true,
        },
        { actor: "desk", tone: "none" },
        { actor: "course", tone: "active", at: "with" },
      ],
    },
    {
      caption: "`bun install`：下載課程用的檢查工具，只要做一次。",
      changes: [
        { actor: "term", text: { l1: "% bun install" }, typing: true },
        { actor: "tools-in", opacity: 1 },
        { actor: "tools", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "`bun run study`：啟動本機學習模式，瀏覽器自動打開。",
      focus: ["browser"],
      changes: [
        {
          actor: "term",
          text: {
            l1: "% bun run study",
            l2: { text: "http://127.0.0.1:4322/?token=…", tone: "dim" },
          },
          typing: true,
        },
        { actor: "browser", opacity: 1, scale: 1 },
        { actor: "mode", opacity: 1 },
        { actor: "day01", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "點 Day 01，開始上課。",
      changes: [
        { actor: "day01", tone: "active", pulse: true },
        { actor: "start", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
