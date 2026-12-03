// CS 20, 「DNS：查通訊錄」: before connecting to example.com, look in the
// cache first. Empty: ask the DNS server, store the IP with its TTL, and use
// it. Next time the answer is still there and the TTL has not reached 0, so
// it is used straight away; once the TTL runs out, ask again. The IP and the
// TTL 52 come from the lesson's `dig` output. The lesson's 47 is not reused:
// there it came from asking the DNS server again (its own cache answered).

import type { StoryScene } from "../types.ts";

const WIRE = { x: 148, y: 230, length: 198 } as const;
const NEAR = WIRE.x + 26;
const FAR = WIRE.x + WIRE.length - 26;

const scene: StoryScene = {
  id: "cs20-dns-cache",
  title: "先看快取，再問 DNS",
  alt: "左下是你的電腦，想連 example.com；上方是快取，右下是 DNS 伺服器，右上是開始連線。第一次快取是空的，所以問 DNS 伺服器，拿到 IP 172.66.147.243 與 TTL 52，存進快取，再拿著 IP 開始連線。下次快取裡有、TTL 還沒倒數到 0，就直接用記住的 IP。TTL 倒數到 0 就過期，要再問一次。",
  actors: [
    {
      id: "browser",
      kind: "laptop",
      x: 80,
      y: 218,
      w: 92,
      text: { label: "你的電腦" },
    },
    {
      id: "dns",
      kind: "server",
      x: 408,
      y: 196,
      units: 2,
      text: { label: "DNS 伺服器" },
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
      id: "want",
      kind: "bubble",
      x: 152,
      y: 152,
      w: 160,
      text: { t: "要連 example.com" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "a-check",
      kind: "arrow",
      x: 152,
      y: 130,
      dx: 0,
      dy: -22,
      text: { t: "先看快取" },
      opacity: 0,
    },
    {
      id: "cache",
      kind: "card",
      x: 150,
      y: 62,
      w: 240,
      rows: 2,
      tint: "gold",
      text: { tag: "快取", r1: { text: "（空的）", tone: "dim" } },
    },
    {
      id: "asking",
      kind: "badge",
      glyph: "question",
      x: 252,
      y: 36,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "hit",
      kind: "badge",
      glyph: "check",
      x: 252,
      y: 36,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "miss",
      kind: "badge",
      glyph: "cross",
      x: 252,
      y: 36,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "use",
      kind: "label",
      x: 268,
      y: 120,
      size: 13,
      anchor: "end",
      text: { t: { text: "直接用記住的 IP", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "a-connect",
      kind: "arrow",
      x: 274,
      y: 60,
      dx: 58,
      dy: 0,
      text: { t: "拿著 IP" },
      opacity: 0,
    },
    {
      id: "connect",
      kind: "box",
      icon: "globe",
      x: 404,
      y: 60,
      w: 136,
      text: { t: "開始連線" },
      opacity: 0,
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
  ],
  beats: [
    {
      caption: "要連 `example.com`，先看快取：有，而且 TTL 還沒到 0 嗎？",
      changes: [
        { actor: "want", opacity: 1, scale: 1 },
        { actor: "a-check", opacity: 1, tone: "active" },
        { actor: "cache", pulse: true },
        { actor: "asking", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "快取裡沒有：問 DNS 伺服器。",
      changes: [
        { actor: "a-check", tone: "none" },
        { actor: "asking", opacity: 0, scale: 0.6, at: "with" },
        { actor: "miss", opacity: 1, scale: 1 },
        { actor: "letter-out", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        { actor: "letter-out", x: FAR, arc: 34, dur: 1000 },
        { actor: "wire-out", tone: "none" },
      ],
    },
    {
      caption: "拿到 IP 與 TTL，存進快取。TTL 是這個答案最多可以記幾秒。",
      changes: [
        { actor: "letter-out", opacity: 0, scale: 0.6 },
        { actor: "miss", opacity: 0, scale: 0.6, at: "with" },
        { actor: "wire-out", opacity: 0, at: "with" },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "letter-back", opacity: 1, dur: 200 },
        { actor: "letter-back", x: NEAR, arc: 34, dur: 1000 },
        { actor: "wire-back", tone: "none" },
        {
          actor: "cache",
          text: { r1: "example.com 172.66.147.243", r2: "TTL 52" },
          typing: true,
        },
      ],
    },
    {
      caption: "存好了，直接用記住的 IP：拿著 IP 開始連線。",
      focus: ["use", "a-connect", "connect"],
      changes: [
        { actor: "letter-back", opacity: 0, scale: 0.6 },
        {
          actor: "cache",
          text: { r1: { text: "example.com 172.66.147.243", tone: "ok" } },
          at: "with",
        },
        { actor: "use", opacity: 1 },
        { actor: "a-connect", opacity: 1, tone: "active" },
        { actor: "connect", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "再連一次：快取裡有，TTL 還沒到 0，直接用記住的 IP。",
      changes: [
        { actor: "a-connect", tone: "none" },
        { actor: "want", pulse: true, at: "with" },
        { actor: "cache", text: { r2: "TTL 倒數中，還沒到 0" } },
        { actor: "hit", opacity: 1, scale: 1, at: "with" },
        { actor: "use", pulse: true },
        { actor: "a-connect", tone: "active" },
      ],
    },
    {
      caption: "TTL 倒數到 0 就過期了：當成沒有，再問一次 DNS 伺服器。",
      focus: ["cache", "letter-out"],
      changes: [
        { actor: "hit", opacity: 0, scale: 0.6 },
        { actor: "use", opacity: 0, at: "with" },
        { actor: "a-connect", tone: "dim", at: "with" },
        { actor: "connect", tone: "dim", at: "with" },
        {
          actor: "cache",
          text: {
            r1: { text: "example.com 172.66.147.243", tone: "dim" },
            r2: { text: "TTL 0", tone: "error" },
          },
        },
        { actor: "miss", opacity: 1, scale: 1, at: "with" },
        { actor: "wire-back", opacity: 0 },
        { actor: "wire-out", opacity: 1, at: "with" },
        { actor: "letter-out", x: NEAR, scale: 1, dur: 10, at: "with" },
        { actor: "letter-out", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        { actor: "letter-out", x: FAR, arc: 34, dur: 1000 },
        { actor: "wire-out", tone: "none" },
      ],
    },
  ],
};

export default scene;
