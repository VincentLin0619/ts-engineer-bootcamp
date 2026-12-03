// CS 20, 「TCP 與 UDP：掛號與平信」: the three-way handshake (SYN, SYN-ACK,
// ACK), then segments 0, 1 and 2, with segment 1 lost on the way. The server
// keeps them in sequence-number order, says it is waiting for segment 1, gets
// it again, and confirms everything arrived. Envelopes carry the handshake
// and ACK messages; the segments are cells that land in the server's slots.

import type { Change, StoryScene } from "../types.ts";

const WIRE = { x: 150, y: 226, length: 192 } as const;
const NEAR = WIRE.x + 26;
const FAR = WIRE.x + WIRE.length - 26;
// Where the lost segment stops, halfway along the wire.
const LOST = { x: 246, y: 248 } as const;

const TO_SERVER = "你的電腦 → server";
const FROM_SERVER = "server → 你的電腦";

/** Shows what your computer sends on the ask card, hiding the reply card. */
function ask(row: string): Change[] {
  return [
    { actor: "reply", opacity: 0, scale: 0.94, dur: 240 },
    { actor: "ask", text: { tag: TO_SERVER, r1: "" }, at: "with" },
    { actor: "ask", opacity: 1, scale: 1 },
    { actor: "ask", text: { r1: row }, typing: true },
  ];
}

/** Shows the server's reply on the reply card, hiding the ask card. */
function reply(row: string): Change[] {
  return [
    { actor: "ask", opacity: 0, scale: 0.94, dur: 240 },
    { actor: "reply", text: { tag: FROM_SERVER, r1: "" }, at: "with" },
    { actor: "reply", opacity: 1, scale: 1 },
    { actor: "reply", text: { r1: row }, typing: true },
  ];
}

/** An envelope from your computer to the server. */
function toServer(): Change[] {
  return [
    { actor: "letter-back", opacity: 0, scale: 0.6 },
    { actor: "wire-back", opacity: 0, at: "with" },
    { actor: "wire-out", opacity: 1, at: "with" },
    // Reset while hidden: the envelope goes back to your computer.
    { actor: "letter-out", x: NEAR, scale: 1, dur: 10, at: "with" },
    { actor: "letter-out", opacity: 1, dur: 200 },
    { actor: "wire-out", tone: "active", at: "with" },
    { actor: "letter-out", x: FAR, arc: 34, dur: 1000 },
    { actor: "wire-out", tone: "none" },
  ];
}

/** An envelope from the server back to your computer. */
function fromServer(): Change[] {
  return [
    { actor: "letter-out", opacity: 0, scale: 0.6 },
    { actor: "wire-out", opacity: 0, at: "with" },
    { actor: "wire-back", opacity: 1, at: "with" },
    { actor: "letter-back", x: FAR, scale: 1, dur: 10, at: "with" },
    { actor: "letter-back", opacity: 1, dur: 200 },
    { actor: "wire-back", tone: "active", at: "with" },
    { actor: "letter-back", x: NEAR, arc: 34, dur: 1000 },
    { actor: "wire-back", tone: "none" },
  ];
}

/** A segment cell, waiting unseen at the start of the wire. */
function segment(id: string, n: number) {
  return {
    id,
    kind: "cell" as const,
    x: NEAR,
    y: WIRE.y,
    w: 66,
    tint: "iris" as const,
    text: { v: `第 ${n} 段` },
    opacity: 0,
  };
}

const scene: StoryScene = {
  id: "cs20-tcp-retransmit",
  title: "TCP：握手、編號、重送",
  alt: "左邊是你的電腦，右邊是 server，上方的卡片寫著每個訊息。先三次握手：SYN 我想連線、SYN-ACK 好我也準備好了、ACK 收到開始吧。接著送出第 0、1、2 段，第 1 段在路上遺失；server 回 ACK 說第 0 段收到了、在等第 1 段；你的電腦重送第 1 段，server 回 ACK 全部收到了，三段照順序排在 server 裡。",
  actors: [
    {
      id: "computer",
      kind: "laptop",
      x: 80,
      y: 218,
      w: 92,
      text: { label: "你的電腦" },
    },
    {
      id: "server",
      kind: "server",
      x: 404,
      y: 196,
      units: 3,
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
      id: "ask",
      kind: "card",
      x: 240,
      y: 46,
      w: 280,
      rows: 1,
      text: { tag: TO_SERVER },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "reply",
      kind: "card",
      x: 240,
      y: 46,
      w: 280,
      rows: 1,
      tint: "pine",
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "letter-out",
      kind: "envelope",
      x: NEAR,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "letter-back",
      kind: "envelope",
      x: FAR,
      y: WIRE.y,
      tint: "pine",
      opacity: 0,
    },
    segment("seg0", 0),
    segment("seg1", 1),
    segment("seg2", 2),
    {
      id: "lost",
      kind: "badge",
      glyph: "cross",
      x: LOST.x + 36,
      y: LOST.y - 22,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "done",
      kind: "badge",
      glyph: "check",
      x: 124,
      y: 188,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "三次握手的第一個訊息：SYN，「我想連線」。",
      changes: [...ask("SYN：我想連線"), ...toServer()],
    },
    {
      caption: "server 回 SYN-ACK：「好，我也準備好了」。",
      changes: [...reply("SYN-ACK：好，我也準備好了"), ...fromServer()],
    },
    {
      caption: "再回 ACK：「收到，開始吧」。連線建立了，可以傳資料了。",
      changes: [...ask("ACK：收到，開始吧"), ...toServer()],
    },
    {
      caption: "第 0、1、2 段依序送出，第 1 段在路上遺失了。",
      focus: ["seg1", "server"],
      changes: [
        ...ask("第 0 段、第 1 段、第 2 段"),
        { actor: "letter-out", opacity: 0, scale: 0.6 },
        { actor: "wire-out", tone: "active", at: "with" },
        { actor: "seg0", opacity: 1, dur: 150 },
        { actor: "seg0", x: FAR, arc: 34, dur: 800 },
        { actor: "seg0", opacity: 0, scale: 0.6, dur: 200 },
        { actor: "server", text: { u1: "第 0 段" }, at: "with" },
        { actor: "seg1", opacity: 1, dur: 150 },
        { actor: "seg1", x: LOST.x, dur: 500 },
        { actor: "seg1", y: LOST.y, tone: "error", dur: 300 },
        { actor: "lost", opacity: 1, scale: 1, at: "with" },
        { actor: "seg2", opacity: 1, dur: 150 },
        { actor: "seg2", x: FAR, arc: 40, dur: 800 },
        { actor: "seg2", opacity: 0, scale: 0.6, dur: 200 },
        { actor: "server", text: { u3: "第 2 段" }, at: "with" },
        { actor: "wire-out", tone: "none" },
      ],
    },
    {
      caption: "server 照序號排好，回 ACK：「第 0 段收到了，我在等第 1 段」。",
      focus: ["reply", "letter-back"],
      changes: [
        { actor: "seg1", opacity: 0 },
        { actor: "lost", opacity: 0, scale: 0.6, at: "with" },
        {
          actor: "server",
          text: { u2: { text: "等第 1 段", tone: "active" } },
          at: "with",
        },
        ...reply("ACK：第 0 段收到了，我在等第 1 段"),
        ...fromServer(),
      ],
    },
    {
      caption: "第 1 段沒收到確認，你的電腦就重送第 1 段。",
      focus: ["seg1", "server"],
      changes: [
        ...ask("重送第 1 段"),
        { actor: "letter-back", opacity: 0, scale: 0.6 },
        { actor: "wire-back", opacity: 0, at: "with" },
        { actor: "wire-out", opacity: 1, tone: "active", at: "with" },
        // Reset while hidden: segment 1 starts again from your computer.
        {
          actor: "seg1",
          x: NEAR,
          y: 226,
          scale: 1,
          tone: "none",
          dur: 10,
          at: "with",
        },
        { actor: "seg1", opacity: 1, dur: 150 },
        { actor: "seg1", x: FAR, arc: 34, dur: 800 },
        { actor: "seg1", opacity: 0, scale: 0.6, dur: 200 },
        {
          actor: "server",
          text: { u2: { text: "第 1 段", tone: "active" } },
          at: "with",
        },
        { actor: "wire-out", tone: "none" },
      ],
    },
    {
      caption: "server 回 ACK：「全部收到了」。三段照順序到齊。",
      focus: ["reply", "letter-back", "done"],
      changes: [
        {
          actor: "server",
          text: {
            u1: { text: "第 0 段", tone: "ok" },
            u2: { text: "第 1 段", tone: "ok" },
            u3: { text: "第 2 段", tone: "ok" },
          },
        },
        ...reply("ACK：全部收到了"),
        ...fromServer(),
        { actor: "done", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
