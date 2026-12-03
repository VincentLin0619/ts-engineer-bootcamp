// CS 20, 「打開一個網址時發生什麼事」: the eight messages of opening
// https://example.com, one per beat. The browser asks DNS for the address,
// then TCP connects, TLS shows the certificate and agrees on encryption, and
// only then the HTTP request and response go, locked. Like the Day 13 pilot,
// envelopes carry the messages and a card above shows what each one says:
// foam for what the browser sends, pine for the replies.

import type { Change, StoryScene } from "../types.ts";

// Where the envelopes start and stop on each wire.
const DNS_NEAR = { x: 160, y: 199 } as const;
const DNS_FAR = { x: 318, y: 103 } as const;
const SITE_Y = 244;
const SITE_NEAR = 176;
const SITE_FAR = 316;

/** Shows what the browser sends on the ask card, hiding the reply card. */
function ask(tag: string, row: string): Change[] {
  return [
    { actor: "reply", opacity: 0, scale: 0.94, dur: 240 },
    { actor: "ask", text: { tag, r1: "" }, at: "with" },
    { actor: "ask", opacity: 1, scale: 1 },
    { actor: "ask", text: { r1: row }, typing: true },
  ];
}

/** Shows a reply on the reply card, hiding the ask card. */
function reply(tag: string, row: string): Change[] {
  return [
    { actor: "ask", opacity: 0, scale: 0.94, dur: 240 },
    { actor: "reply", text: { tag, r1: "" }, at: "with" },
    { actor: "reply", opacity: 1, scale: 1 },
    { actor: "reply", text: { r1: row }, typing: true },
  ];
}

/** An envelope from the browser to example.com's server. */
function toSite(): Change[] {
  return [
    { actor: "letter-back", opacity: 0, scale: 0.6 },
    { actor: "wire-back", opacity: 0, at: "with" },
    { actor: "wire-out", opacity: 1, at: "with" },
    // Reset while hidden: the envelope goes back to the browser.
    { actor: "letter-out", x: SITE_NEAR, scale: 1, dur: 10, at: "with" },
    { actor: "letter-out", opacity: 1, dur: 200 },
    { actor: "wire-out", tone: "active", at: "with" },
    { actor: "letter-out", x: SITE_FAR, arc: 34, dur: 1000 },
    { actor: "wire-out", tone: "none" },
  ];
}

/** An envelope from example.com's server back to the browser. */
function fromSite(): Change[] {
  return [
    { actor: "letter-out", opacity: 0, scale: 0.6 },
    { actor: "wire-out", opacity: 0, at: "with" },
    { actor: "wire-back", opacity: 1, at: "with" },
    { actor: "letter-back", x: SITE_FAR, scale: 1, dur: 10, at: "with" },
    { actor: "letter-back", opacity: 1, dur: 200 },
    { actor: "wire-back", tone: "active", at: "with" },
    { actor: "letter-back", x: SITE_NEAR, arc: 34, dur: 1000 },
    { actor: "wire-back", tone: "none" },
  ];
}

const TO_DNS = "你的瀏覽器 → DNS 伺服器";
const FROM_DNS = "DNS 伺服器 → 你的瀏覽器";
const TO_SITE = "你的瀏覽器 → example.com";
const FROM_SITE = "example.com → 你的瀏覽器";

const scene: StoryScene = {
  id: "cs20-open-url",
  title: "打開 example.com 的八個訊息",
  alt: "左下是你的瀏覽器，右上是 DNS 伺服器，右下是 example.com 的 server。瀏覽器先問 DNS 伺服器 example.com 的地址，拿到 IP 位址；接著和 server 用 TCP 建立連線，再用 TLS 打招呼、拿到憑證並約好加密方式；最後才送出上鎖的 HTTP request GET /，收到上鎖的 200 OK 與網頁。上方的卡片寫著每個訊息的內容。",
  height: 320,
  actors: [
    {
      id: "browser",
      kind: "laptop",
      x: 80,
      y: 236,
      w: 92,
      text: { label: "你的瀏覽器" },
    },
    {
      id: "dns",
      kind: "server",
      x: 412,
      y: 52,
      units: 1,
      text: { label: "DNS 伺服器" },
    },
    {
      id: "site",
      kind: "server",
      x: 404,
      y: 214,
      units: 3,
      text: { label: "example.com" },
    },
    {
      id: "wire-dns",
      kind: "wire",
      x: 136,
      y: 214,
      dx: 216,
      dy: -132,
    },
    {
      id: "wire-dns-back",
      kind: "wire",
      x: 352,
      y: 82,
      dx: -216,
      dy: 132,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "wire-out",
      kind: "wire",
      x: 150,
      y: SITE_Y,
      dx: 192,
      dy: 0,
    },
    {
      id: "wire-back",
      kind: "wire",
      x: 342,
      y: SITE_Y,
      dx: -192,
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "ask",
      kind: "card",
      x: 178,
      y: 44,
      w: 316,
      rows: 1,
      text: { tag: TO_DNS },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "reply",
      kind: "card",
      x: 178,
      y: 44,
      w: 316,
      rows: 1,
      tint: "pine",
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "dns-out",
      kind: "envelope",
      x: DNS_NEAR.x,
      y: DNS_NEAR.y,
      opacity: 0,
    },
    {
      id: "dns-back",
      kind: "envelope",
      x: DNS_FAR.x,
      y: DNS_FAR.y,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "letter-out",
      kind: "envelope",
      x: SITE_NEAR,
      y: SITE_Y,
      opacity: 0,
    },
    {
      id: "letter-back",
      kind: "envelope",
      x: SITE_FAR,
      y: SITE_Y,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "ip",
      kind: "pill",
      x: 96,
      y: 166,
      w: 124,
      tint: "pine",
      text: { t: "172.66.147.243" },
      opacity: 0,
    },
    {
      id: "link",
      kind: "pill",
      x: 258,
      y: 276,
      w: 104,
      text: { t: "已連線" },
      opacity: 0,
    },
    {
      id: "done",
      kind: "badge",
      glyph: "check",
      x: 128,
      y: 204,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "先查地址：問 DNS 伺服器「`example.com` 的地址是什麼？」",
      focus: ["ask", "dns-out"],
      changes: [
        ...ask(TO_DNS, "DNS：example.com 的地址是什麼？"),
        { actor: "dns-out", opacity: 1, dur: 200 },
        { actor: "wire-dns", tone: "active", at: "with" },
        { actor: "dns-out", x: DNS_FAR.x, y: DNS_FAR.y, arc: 16, dur: 1000 },
        { actor: "wire-dns", tone: "none" },
      ],
    },
    {
      caption: "DNS 伺服器回覆一個 IP 位址，例如 `172.66.147.243`。",
      focus: ["dns-back", "ip"],
      changes: [
        ...reply(FROM_DNS, "一個 IP 位址"),
        { actor: "dns-out", opacity: 0, scale: 0.6 },
        { actor: "wire-dns", opacity: 0, at: "with" },
        { actor: "wire-dns-back", opacity: 1, tone: "active", at: "with" },
        { actor: "dns-back", opacity: 1, dur: 200 },
        { actor: "dns-back", x: DNS_NEAR.x, y: DNS_NEAR.y, arc: 16, dur: 1000 },
        { actor: "wire-dns-back", tone: "none" },
        { actor: "ip", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "拿著 IP 連過去，TCP 先說：「我想連線」。",
      focus: ["ask", "letter-out"],
      changes: [
        { actor: "dns-back", opacity: 0, scale: 0.6 },
        { actor: "wire-dns-back", tone: "dim", at: "with" },
        ...ask(TO_SITE, "TCP：我想連線"),
        ...toSite(),
      ],
    },
    {
      caption: "server 回：「好，連上了」。TCP 連線建立起來了。",
      focus: ["reply", "letter-back"],
      changes: [
        ...reply(FROM_SITE, "TCP：好，連上了"),
        ...fromSite(),
        { actor: "link", opacity: 1, tone: "ok", at: "with" },
      ],
    },
    {
      caption: "TLS 握手：先打招呼，請 server 出示憑證。",
      focus: ["ask", "letter-out"],
      changes: [...ask(TO_SITE, "TLS：打招呼，請出示憑證"), ...toSite()],
    },
    {
      caption: "server 出示憑證，並約好加密方式。之後的內容都上鎖了。",
      focus: ["reply", "letter-back"],
      changes: [
        ...reply(FROM_SITE, "TLS：憑證，並約好加密方式"),
        ...fromSite(),
        { actor: "link", text: { t: "已連線，已上鎖" }, at: "with" },
        { actor: "link", pulse: true },
      ],
    },
    {
      caption: "準備工作做完，才送出 Day 13 那段 HTTP request：`GET /`。",
      focus: ["ask", "letter-out"],
      changes: [...ask(TO_SITE, "HTTP request：GET /（已上鎖）"), ...toSite()],
    },
    {
      caption: "server 回 `200 OK` 與網頁，一樣上鎖送回來。",
      focus: ["reply", "letter-back"],
      changes: [
        ...reply(FROM_SITE, "HTTP response：200 OK 與網頁（已上鎖）"),
        ...fromSite(),
        { actor: "done", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
