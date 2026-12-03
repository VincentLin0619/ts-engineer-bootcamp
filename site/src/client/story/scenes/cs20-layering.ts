// CS 20, 「分層：一層包一層信封」: the HTTP text gets a TCP header, then an IP
// header, leaves over Wi-Fi as one parcel, hops from station to station, and
// the server unwraps it from the outside in until it reads the HTTP text.
// Each header is a cell added in front of what the layer above handed over.

import type { StoryScene } from "../types.ts";

const PACKET_Y = 120;
const OPENED_Y = 80;
const WIRE = { x: 140, y: 226, length: 202 } as const;
const STOPS = [208, 274] as const;

const scene: StoryScene = {
  id: "cs20-layering",
  title: "一層包一層信封",
  alt: "左邊是你的電腦，右邊是 server，中間的線上有兩個中繼站。HTTP 文字 GET / HTTP/1.1 … 先在外面套上 TCP 標頭，再套上 IP 標頭，交給連結層變成一個包裹，從 Wi-Fi 送出去，經過一站一站到達 server。server 從外層開始拆：先拆掉 IP 標頭，再拆掉 TCP 標頭，最後讀到 HTTP 文字。",
  actors: [
    {
      id: "browser",
      kind: "laptop",
      x: 78,
      y: 214,
      w: 86,
      text: { label: "你的電腦" },
    },
    {
      id: "server",
      kind: "server",
      x: 404,
      y: 192,
      units: 3,
      text: { label: "server" },
    },
    {
      id: "wire",
      kind: "wire",
      x: WIRE.x,
      y: WIRE.y,
      dx: WIRE.length,
      dy: 0,
    },
    {
      id: "stop-1",
      kind: "node",
      x: STOPS[0],
      y: WIRE.y,
      r: 10,
      tint: "muted",
    },
    {
      id: "stop-2",
      kind: "node",
      x: STOPS[1],
      y: WIRE.y,
      r: 10,
      tint: "muted",
    },
    {
      id: "layer",
      kind: "label",
      x: 130,
      y: 58,
      size: 14,
      text: { t: "應用層" },
      opacity: 0,
    },
    // The parcel being wrapped on your computer, outermost header first.
    {
      id: "s-ip",
      kind: "cell",
      x: 47,
      y: PACKET_Y - 24,
      w: 66,
      tint: "gold",
      text: { v: "IP 標頭" },
      opacity: 0,
    },
    {
      id: "s-tcp",
      kind: "cell",
      x: 121,
      y: PACKET_Y - 24,
      w: 74,
      tint: "iris",
      text: { v: "TCP 標頭" },
      opacity: 0,
    },
    {
      id: "s-http",
      kind: "cell",
      x: 204,
      y: PACKET_Y,
      w: 84,
      text: { v: "HTTP 文字", i: "GET / HTTP/1.1 …" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "letter",
      kind: "envelope",
      x: 130,
      y: PACKET_Y,
      opacity: 0,
      scale: 0.6,
    },
    // The same parcel being opened on the server.
    {
      id: "r-ip",
      kind: "cell",
      x: 267,
      y: OPENED_Y,
      w: 66,
      tint: "gold",
      text: { v: "IP 標頭" },
      opacity: 0,
    },
    {
      id: "r-tcp",
      kind: "cell",
      x: 341,
      y: OPENED_Y,
      w: 74,
      tint: "iris",
      text: { v: "TCP 標頭" },
      opacity: 0,
    },
    {
      id: "r-http",
      kind: "cell",
      x: 424,
      y: OPENED_Y,
      w: 84,
      text: { v: "HTTP 文字" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "寫信的人只管內容：應用層寫好 HTTP 文字 `GET / HTTP/1.1 …`。",
      changes: [
        { actor: "layer", opacity: 1 },
        { actor: "s-http", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "交給傳輸層：在外面套上 TCP 標頭，變成「TCP 標頭 + HTTP」。",
      changes: [
        { actor: "layer", text: { t: "傳輸層" } },
        { actor: "s-tcp", opacity: 1, dur: 200, at: "with" },
        { actor: "s-tcp", y: PACKET_Y, dur: 500 },
        { actor: "s-tcp", tone: "active" },
      ],
    },
    {
      caption: "交給網路層：再套上 IP 標頭。上一層交來的，整個都是內容。",
      changes: [
        { actor: "layer", text: { t: "網路層" } },
        { actor: "s-tcp", tone: "none", at: "with" },
        { actor: "s-ip", opacity: 1, dur: 200, at: "with" },
        { actor: "s-ip", y: PACKET_Y, dur: 500 },
        { actor: "s-ip", tone: "active" },
      ],
    },
    {
      caption: "交給連結層：變成電波或電訊號，從 Wi-Fi 送出去。",
      changes: [
        { actor: "layer", text: { t: "連結層" } },
        { actor: "s-ip", opacity: 0, scale: 0.9, at: "with" },
        { actor: "s-tcp", opacity: 0, scale: 0.9, at: "with" },
        { actor: "s-http", opacity: 0, scale: 0.9, at: "with" },
        { actor: "letter", opacity: 1, scale: 1, at: "with" },
        { actor: "letter", x: WIRE.x + 26, y: WIRE.y, dur: 800 },
        { actor: "wire", tone: "active" },
      ],
    },
    {
      caption: "經過一站一站，到達對方。",
      changes: [
        { actor: "letter", x: STOPS[0], arc: 20, dur: 600 },
        { actor: "stop-1", tone: "active", pulse: true },
        { actor: "letter", x: STOPS[1], arc: 20, dur: 600 },
        { actor: "stop-1", tone: "none", at: "with" },
        { actor: "stop-2", tone: "active", pulse: true },
        { actor: "letter", x: WIRE.x + WIRE.length - 26, arc: 20, dur: 600 },
        { actor: "stop-2", tone: "none", at: "with" },
        { actor: "wire", tone: "none" },
      ],
    },
    {
      caption: "對方從最外層開始拆：先拆掉 IP 標頭。",
      changes: [
        { actor: "letter", opacity: 0, scale: 0.6 },
        { actor: "layer", opacity: 0, at: "with" },
        { actor: "r-ip", opacity: 1, at: "with" },
        { actor: "r-tcp", opacity: 1, at: "with" },
        { actor: "r-http", opacity: 1, at: "with" },
        { actor: "r-ip", y: OPENED_Y - 26, opacity: 0.35, tone: "dim" },
      ],
    },
    {
      caption: "再拆掉 TCP 標頭；拆到最裡面，server 讀到 HTTP 文字。",
      changes: [
        { actor: "r-ip", opacity: 0 },
        { actor: "r-tcp", y: OPENED_Y - 26, opacity: 0.35, tone: "dim" },
        { actor: "r-http", tone: "ok", pulse: true },
        { actor: "server", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
