// Day 14, 「`fetch` 與 `Response`」: one call to the weather API with its two
// awaits. The first `await fetch(url, { headers })` waits for the start of
// the response (status code and headers); the program checks `response.ok`;
// the second `await response.json()` waits for the body, which arrives as an
// `unknown` value and only becomes a `Weather` after its shape is checked.

import type { StoryScene } from "../types.ts";

const WIRE = { x: 176, y: 230, length: 132 } as const;

const scene: StoryScene = {
  id: "day14-fetch-two-awaits",
  title: "一次呼叫，兩次 await",
  alt: "左邊是你的程式（筆電），右邊是天氣 API。第一次 await fetch 送出帶 API key 的 request，先拿回 Response 的狀態碼 200 與標頭；程式檢查 response.ok 是 true。第二次 await response.json() 等 body 讀完，得到型別是 unknown 的值，檢查形狀之後才變成 Weather。",
  actors: [
    {
      id: "program",
      kind: "laptop",
      x: 110,
      y: 222,
      w: 92,
      text: { label: "你的程式" },
    },
    {
      id: "api",
      kind: "server",
      x: 370,
      y: 200,
      units: 3,
      text: { label: "天氣 API" },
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
    // The line of code the program is waiting on.
    {
      id: "code",
      kind: "label",
      x: 60,
      y: 172,
      size: 13,
      anchor: "start",
      mono: true,
    },
    {
      id: "request",
      kind: "card",
      x: 240,
      y: 70,
      w: 290,
      rows: 2,
      text: {
        tag: "request（你的程式 → 天氣 API）",
        r1: "GET /weather?city=台北",
        r2: "Authorization: Bearer ...",
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "response",
      kind: "card",
      x: 240,
      y: 74,
      w: 290,
      rows: 3,
      blankAfter: 2,
      tint: "pine",
      text: {
        tag: "Response（天氣 API → 你的程式）",
        r3: { text: "（body 還沒讀）", tone: "dim" },
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "ok",
      kind: "badge",
      glyph: "check",
      x: 256,
      y: 56,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "letter-out",
      kind: "envelope",
      x: WIRE.x + 26,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "letter-head",
      kind: "envelope",
      x: WIRE.x + WIRE.length - 26,
      y: WIRE.y,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "letter-body",
      kind: "envelope",
      x: WIRE.x + WIRE.length - 26,
      y: WIRE.y,
      tint: "pine",
      opacity: 0,
    },
    // What the program holds, drawn on its screen.
    {
      id: "value",
      kind: "pill",
      x: 110,
      y: 220,
      w: 78,
      text: { t: "unknown" },
      opacity: 0,
      scale: 0.8,
    },
  ],
  beats: [
    {
      caption:
        "第一次 `await`：`fetch(url, { headers })` 送出帶 API key 的 request。",
      changes: [
        {
          actor: "code",
          text: { t: "await fetch(url, { headers })" },
          typing: true,
        },
        { actor: "request", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "request 送到天氣 API。這次 `await` 等的是 response 的開頭。",
      changes: [
        { actor: "request", opacity: 0, scale: 0.9, dur: 320 },
        { actor: "letter-out", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        {
          actor: "letter-out",
          x: WIRE.x + WIRE.length - 26,
          arc: 34,
          dur: 1000,
        },
        { actor: "wire-out", tone: "none" },
        { actor: "api", pulse: true, at: "with" },
      ],
    },
    {
      caption: "先回來的是 `Response`：狀態碼與標頭。body 還沒讀。",
      changes: [
        { actor: "letter-out", opacity: 0, scale: 0.6 },
        { actor: "response", opacity: 1, scale: 1 },
        {
          actor: "response",
          text: {
            r1: "HTTP/1.1 200 OK",
            r2: "Content-Type: application/json",
          },
          typing: true,
        },
        { actor: "wire-out", opacity: 0 },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "letter-head", opacity: 1, dur: 200 },
        { actor: "letter-head", x: WIRE.x + 26, arc: 34, dur: 1000 },
        { actor: "wire-back", tone: "none" },
      ],
    },
    {
      caption: "檢查 `response.ok`：狀態碼在 200–299 之間，所以是 `true`。",
      changes: [
        { actor: "letter-head", opacity: 0, scale: 0.6 },
        { actor: "code", text: { t: "response.ok" }, at: "with" },
        {
          actor: "response",
          text: { r1: { text: "HTTP/1.1 200 OK", tone: "ok" } },
        },
        { actor: "ok", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "第二次 `await`：`response.json()` 等 body 全部讀完。",
      changes: [
        { actor: "ok", opacity: 0, scale: 0.6 },
        {
          actor: "response",
          text: { r1: "HTTP/1.1 200 OK" },
          at: "with",
        },
        {
          actor: "code",
          text: { t: "await response.json()" },
          typing: true,
        },
        { actor: "letter-body", opacity: 1, dur: 200 },
        { actor: "wire-back", tone: "active", at: "with" },
      ],
    },
    {
      caption: "body 讀完：JSON 文字轉回值，型別當作 `unknown`。",
      changes: [
        { actor: "letter-body", x: WIRE.x + 26, arc: 34, dur: 1000 },
        { actor: "wire-back", tone: "none" },
        {
          actor: "response",
          text: { r3: '{ "city": "台北", … }' },
          typing: true,
          at: "with",
        },
        { actor: "value", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "最後檢查形狀。通過之後才是 `Weather`，可以放心使用。",
      changes: [
        { actor: "letter-body", opacity: 0, scale: 0.6 },
        { actor: "code", opacity: 0, at: "with" },
        { actor: "value", text: { t: "Weather" }, tone: "ok" },
        { actor: "value", pulse: true },
      ],
    },
  ],
};

export default scene;
