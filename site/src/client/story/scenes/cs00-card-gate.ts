// CS 00, 「電腦在做的四件事」: the computer in an MRT gate when you tap an
// EasyCard. Input reads the card, processing checks the balance and works
// out the fare, then storage writes the new balance back while output opens
// the gate and shows the balance. One beat per box of the lesson's diagram,
// then the four jobs together.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "cs00-card-gate",
  title: "刷悠遊卡進站",
  alt: "左下是乘客，手上拿著悠遊卡。卡片靠近感應區，出現「輸入：讀到卡片資料」；資料往下交給「處理：閘門裡的電腦，檢查餘額、算車資」；處理完往右分成兩條：「儲存：寫回新的餘額」和「輸出：開門、顯示餘額」。最後四張卡片的標籤一起亮起。",
  actors: [
    { id: "you", kind: "person", x: 44, y: 226, text: { label: "乘客" } },
    {
      id: "ezcard",
      kind: "pill",
      x: 92,
      y: 236,
      w: 66,
      tint: "gold",
      text: { t: "悠遊卡" },
    },
    {
      id: "in",
      kind: "card",
      x: 200,
      y: 48,
      w: 112,
      rows: 1,
      text: { tag: "輸入", r1: "讀到卡片資料" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-in",
      kind: "arrow",
      x: 200,
      y: 84,
      dx: 0,
      dy: 34,
      text: { t: "交給電腦處理" },
      opacity: 0,
    },
    {
      id: "proc",
      kind: "card",
      x: 200,
      y: 166,
      w: 150,
      rows: 2,
      tint: "iris",
      text: { tag: "處理", r1: "閘門裡的電腦", r2: "檢查餘額、算車資" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-save",
      kind: "arrow",
      x: 277,
      y: 134,
      dx: 71,
      dy: 0,
      text: { t: "記下這一筆" },
      opacity: 0,
    },
    {
      id: "save",
      kind: "card",
      x: 410,
      y: 134,
      w: 112,
      rows: 1,
      tint: "gold",
      text: { tag: "儲存", r1: "寫回新的餘額" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a-out",
      kind: "arrow",
      x: 277,
      y: 202,
      dx: 71,
      dy: 0,
      text: { t: "告訴乘客" },
      opacity: 0,
    },
    {
      id: "out",
      kind: "card",
      x: 410,
      y: 202,
      w: 120,
      rows: 1,
      tint: "pine",
      text: { tag: "輸出", r1: "開門、顯示餘額" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption: "刷悠遊卡：卡片靠近感應區，閘門讀到卡片裡的資料。這是輸入。",
      changes: [
        { actor: "ezcard", x: 104, y: 48, arc: 24, dur: 900 },
        { actor: "in", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "資料交給閘門裡的電腦，照著程式檢查餘額、算車資。這是處理。",
      changes: [
        { actor: "in", tone: "none" },
        { actor: "ezcard", tone: "dim", at: "with" },
        { actor: "a-in", opacity: 1, tone: "active" },
        { actor: "proc", opacity: 1, scale: 1, tone: "active" },
      ],
    },
    {
      caption: "處理完之後，把扣款後的新餘額寫回去。這是儲存。",
      // The input arrow only fades back here; following it too would widen
      // the phone shot until the words get small.
      focus: ["a-save", "save"],
      changes: [
        { actor: "a-in", tone: "none" },
        { actor: "a-save", opacity: 1, tone: "active" },
        { actor: "save", opacity: 1, scale: 1, tone: "ok" },
      ],
    },
    {
      caption: "同時把結果告訴乘客：開門、顯示餘額。這是輸出。",
      focus: ["a-out", "out"],
      changes: [
        { actor: "a-save", tone: "none" },
        { actor: "a-out", opacity: 1, tone: "active" },
        { actor: "out", opacity: 1, scale: 1, tone: "ok" },
        { actor: "you", pulse: true },
      ],
    },
    {
      caption: "輸入、處理、儲存、輸出：每一台電腦都在做這四件事。",
      // The processing card sits between these, so the close-up shows it too.
      focus: ["in", "save", "out"],
      changes: [
        { actor: "a-out", tone: "none" },
        { actor: "proc", tone: "none", at: "with" },
        { actor: "in", text: { tag: { text: "輸入", tone: "active" } } },
        {
          actor: "proc",
          text: { tag: { text: "處理", tone: "active" } },
          at: 400,
        },
        {
          actor: "save",
          text: { tag: { text: "儲存", tone: "active" } },
          at: 700,
        },
        {
          actor: "out",
          text: { tag: { text: "輸出", tone: "active" } },
          at: 1000,
        },
      ],
    },
  ],
};

export default scene;
