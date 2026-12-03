// Day 14, 「兩種失敗」: after `await fetch(url)` the program asks two
// questions. No response at all (cannot connect, timed out): `fetch` throws,
// caught with try/catch. A response arrived: look at `response.ok`. `true`
// (2xx) means read the body and check its shape; `false` (4xx, 5xx) means
// `fetch` did not throw and the program has to check and handle it itself.

import type { StoryScene } from "../types.ts";

const WIRE = { x: 160, y: 236, length: 170 } as const;
const MID = WIRE.x + WIRE.length / 2;

const scene: StoryScene = {
  id: "day14-two-failures",
  title: "兩種失敗",
  alt: "左邊是你的程式（筆電），右邊是 server。第一次 request 送到一半就斷了，連不上或逾時，fetch 直接 throw，要用 try／catch 接住。第二次收到 200 OK，response.ok 是 true，讀 body、檢查形狀後使用。第三次收到 404 Not Found，ok 是 false，fetch 不會 throw，要自己檢查並處理。右上角依序列出三種結果。",
  actors: [
    {
      id: "program",
      kind: "laptop",
      x: 96,
      y: 226,
      w: 88,
      text: { label: "你的程式" },
    },
    {
      id: "server",
      kind: "server",
      x: 392,
      y: 216,
      units: 2,
      text: { label: "server" },
    },
    {
      id: "wire-out",
      kind: "wire",
      x: WIRE.x,
      y: WIRE.y,
      dx: WIRE.length,
      dy: 0,
    },
    {
      id: "wire-back",
      kind: "wire",
      x: WIRE.x + WIRE.length,
      y: WIRE.y,
      dx: -WIRE.length,
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "code",
      kind: "label",
      x: 96,
      y: 178,
      size: 13,
      mono: true,
    },
    {
      id: "ask",
      kind: "bubble",
      x: 110,
      y: 128,
      w: 184,
      text: { t: "有收到 response 嗎？" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "letter",
      kind: "envelope",
      x: WIRE.x + 26,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "cut",
      kind: "badge",
      glyph: "cross",
      x: MID,
      y: 204,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "cut-why",
      kind: "label",
      x: MID,
      y: 176,
      size: 13,
      text: { t: { text: "連不上、逾時", tone: "error" } },
      opacity: 0,
    },
    {
      id: "status-ok",
      kind: "pill",
      x: WIRE.x + WIRE.length - 40,
      y: WIRE.y,
      w: 70,
      tint: "pine",
      text: { t: "200 OK" },
      opacity: 0,
    },
    {
      id: "status-bad",
      kind: "pill",
      x: WIRE.x + WIRE.length - 64,
      y: WIRE.y,
      w: 120,
      tint: "pine",
      text: { t: "404 Not Found" },
      opacity: 0,
    },
    // The three outcomes, listed top right as they happen.
    {
      id: "out-throw",
      kind: "box",
      icon: "alert",
      x: 340,
      y: 30,
      w: 270,
      tone: "error",
      text: { t: "throw，用 try／catch 接住" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "out-ok",
      kind: "box",
      icon: "check",
      x: 340,
      y: 84,
      w: 270,
      tone: "ok",
      text: { t: "讀 body，檢查形狀後使用" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "out-check",
      kind: "box",
      icon: "alert",
      x: 340,
      y: 138,
      w: 270,
      tone: "error",
      text: { t: "不會 throw，要自己檢查並處理" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption:
        "`await fetch(url)` 送出 request。第一個問題：有收到 response 嗎？",
      changes: [
        { actor: "code", text: { t: "await fetch(url)" }, typing: true },
        { actor: "letter", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        { actor: "letter", x: MID, arc: 24, dur: 800 },
        { actor: "ask", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "沒有收到：連不上 server，或是等太久、逾時了。",
      changes: [
        { actor: "wire-out", tone: "dim" },
        { actor: "server", tone: "dim", at: "with" },
        { actor: "letter", tone: "dim", at: "with" },
        { actor: "cut", opacity: 1, scale: 1 },
        { actor: "cut-why", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "這時 `fetch` 直接 throw，要用 `try／catch` 接住。",
      changes: [
        { actor: "out-throw", opacity: 1, scale: 1 },
        { actor: "out-throw", pulse: true },
      ],
    },
    {
      caption: "另一次有收到 response（`200 OK`），接著看 `response.ok`。",
      focus: ["ask", "status-ok"],
      changes: [
        { actor: "cut", opacity: 0, scale: 0.6 },
        { actor: "cut-why", opacity: 0, at: "with" },
        { actor: "server", tone: "none", at: "with" },
        { actor: "wire-out", tone: "active", at: "with" },
        { actor: "letter", tone: "none", at: "with" },
        {
          actor: "letter",
          x: WIRE.x + WIRE.length - 26,
          arc: 24,
          dur: 600,
        },
        { actor: "wire-out", opacity: 0 },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "status-ok", opacity: 1, dur: 200 },
        { actor: "status-ok", x: WIRE.x + 34, arc: 24, dur: 900 },
        { actor: "wire-back", tone: "none" },
        { actor: "ask", text: { t: "response.ok？" }, at: "with" },
      ],
    },
    {
      caption: "`true`（2xx）：讀 body，檢查形狀之後再使用。",
      changes: [
        { actor: "letter", opacity: 0, scale: 0.6 },
        { actor: "status-ok", tone: "ok", at: "with" },
        { actor: "out-ok", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "收到 `404 Not Found`：`ok` 是 `false`（4xx、5xx）。",
      changes: [
        { actor: "status-ok", opacity: 0 },
        { actor: "wire-back", tone: "active", at: "with" },
        { actor: "status-bad", opacity: 1, dur: 200 },
        { actor: "status-bad", x: WIRE.x + 60, arc: 24, dur: 900 },
        { actor: "wire-back", tone: "none" },
        { actor: "status-bad", tone: "error", at: "with" },
      ],
    },
    {
      caption: "這時 `fetch` 不會 throw：要自己檢查並處理，不會跳進 `catch`。",
      changes: [
        { actor: "out-check", opacity: 1, scale: 1 },
        { actor: "out-check", pulse: true },
      ],
    },
  ],
};

export default scene;
