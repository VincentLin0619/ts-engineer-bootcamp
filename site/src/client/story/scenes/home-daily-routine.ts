// Home page, 「每天怎麼上課」: the five steps of a lesson day, one beat each.
// The beats follow the ordered list next to the illustration, so the list
// item of the current beat lights up with it.

import type { StoryScene } from "../types.ts";

// Rows of the code drawn on the laptop screen (centre y of each line).
const ROW = [179, 193, 207, 221, 235] as const;

const scene: StoryScene = {
  id: "home-daily-routine",
  title: "每天怎麼上課",
  alt: "一個人坐在筆電前。筆電上依序出現課文與圖、一行一行亮起的程式；右邊的終端機執行範例與測試，最後一張自我檢查清單全部打勾。",
  actors: [
    { id: "you", kind: "person", x: 54, y: 226, text: { label: "你" } },
    { id: "laptop", kind: "laptop", x: 196, y: 207, w: 170 },
    // Step 1 on the screen: a lesson page with a small diagram.
    {
      id: "page",
      kind: "lines",
      x: 156,
      y: 207,
      w: 66,
      widths: [1, 0.8, 0.95, 0.6],
      opacity: 0,
    },
    { id: "box-a", kind: "bar", x: 230, y: 184, w: 40, h: 20, opacity: 0 },
    { id: "arrow", kind: "wire", x: 230, y: 196, dx: 0, dy: 18, opacity: 0 },
    { id: "box-b", kind: "bar", x: 230, y: 228, w: 40, h: 20, opacity: 0 },
    // Step 2 on the screen: code, with the current line highlighted.
    {
      id: "code",
      kind: "lines",
      x: 196,
      y: 207,
      w: 126,
      widths: [0.7, 0.9, 0.5, 0.8, 0.6],
      opacity: 0,
    },
    { id: "now", kind: "bar", x: 196, y: ROW[0], w: 140, h: 13, opacity: 0 },
    {
      id: "guess",
      kind: "bubble",
      x: 88,
      y: 156,
      w: 44,
      text: { t: "?" },
      opacity: 0,
      scale: 0.6,
    },
    // Steps 3 and 4: the terminal on the right.
    {
      id: "term",
      kind: "terminal",
      x: 378,
      y: 72,
      w: 196,
      rows: 2,
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "out",
      kind: "lines",
      x: 346,
      y: 100,
      w: 100,
      widths: [0.9, 0.55],
      opacity: 0,
    },
    {
      id: "exercise",
      kind: "file",
      x: 378,
      y: 205,
      w: 170,
      rows: 1,
      text: {
        name: "exercises/",
        l1: { text: "// TODO", tone: "active" },
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "passed",
      kind: "badge",
      glyph: "check",
      x: 452,
      y: 176,
      opacity: 0,
      scale: 0.6,
    },
    // Step 5: the self-check list, then on to the next day.
    {
      id: "checks",
      kind: "checklist",
      x: 378,
      y: 205,
      w: 170,
      rows: 3,
      text: { c1: "讀懂觀念", c2: "跑過範例", c3: "做完練習" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "next",
      kind: "pill",
      x: 356,
      y: 112,
      w: 92,
      text: { t: "下一天 ›" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "讀觀念說明，看懂每一張圖。",
      changes: [
        { actor: "page", opacity: 1 },
        { actor: "box-a", opacity: 1 },
        { actor: "arrow", opacity: 1, tone: "active" },
        { actor: "box-b", opacity: 1 },
        { actor: "arrow", tone: "none", at: 1400 },
      ],
    },
    {
      caption: "播放動畫，一步一步看程式怎麼執行；遇到「先猜猜看」就先想答案。",
      changes: [
        { actor: "page", opacity: 0 },
        { actor: "box-a", opacity: 0, at: "with" },
        { actor: "arrow", opacity: 0, at: "with" },
        { actor: "box-b", opacity: 0, at: "with" },
        { actor: "code", opacity: 1 },
        { actor: "now", opacity: 1 },
        { actor: "now", y: ROW[1], dur: 420, at: 900 },
        { actor: "now", y: ROW[2], dur: 420, at: 1600 },
        { actor: "guess", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "執行範例：用 `bun run` 跑 `examples/` 裡的程式，改一個值再跑一次。",
      focus: ["term", "out"],
      changes: [
        { actor: "guess", opacity: 0, scale: 0.6 },
        { actor: "now", opacity: 0, at: "with" },
        { actor: "term", opacity: 1, scale: 1 },
        { actor: "term", text: { l1: "$ bun run examples/…" }, typing: true },
        { actor: "out", opacity: 1 },
        { actor: "now", y: ROW[1], dur: 10 },
        { actor: "now", opacity: 1, tone: "active" },
        { actor: "out", pulse: true },
      ],
    },
    {
      caption:
        "做練習：完成 `exercises/` 裡標著 TODO 的地方，用 `bun test day-NN` 檢查。",
      changes: [
        { actor: "now", opacity: 0, tone: "none" },
        { actor: "out", opacity: 0, at: "with" },
        { actor: "exercise", opacity: 1, scale: 1 },
        {
          actor: "exercise",
          text: { l1: { text: "// TODO", tone: "dim" } },
          at: 1000,
        },
        {
          actor: "term",
          text: { l1: "$ bun test day-NN", l2: "" },
          typing: true,
        },
        { actor: "term", text: { l2: { text: "0 fail", tone: "ok" } } },
        { actor: "passed", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "勾完自我檢查清單，再進入下一天。",
      changes: [
        { actor: "exercise", opacity: 0, scale: 0.94 },
        { actor: "passed", opacity: 0, at: "with" },
        { actor: "code", opacity: 0, at: "with" },
        // The terminal is done with; its place goes to 「下一天」.
        { actor: "term", opacity: 0, at: "with" },
        { actor: "checks", opacity: 1, scale: 1 },
        { actor: "checks", text: { k1: { text: "✓", tone: "ok" } }, at: 1000 },
        { actor: "checks", text: { k2: { text: "✓", tone: "ok" } }, at: 1300 },
        { actor: "checks", text: { k3: { text: "✓", tone: "ok" } }, at: 1600 },
        { actor: "next", opacity: 1, x: 378, at: 1900 },
      ],
    },
  ],
};

export default scene;
