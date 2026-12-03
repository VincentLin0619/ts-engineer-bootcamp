// Day 13, 「request 與 response 的結構」: the 「新增一筆待辦事項」 exchange.
// The client writes a request (method and path, a header, a blank line, the
// body), sends it, the server adds the item and answers with a response
// (status code, header, body). The rows are the lesson's own example.
// Then a second round from the same diagram: `GET /todos/1`, answered with
// `200 OK` and that item.

import type { StoryScene } from "../types.ts";

const WIRE = { x: 172, y: 226, length: 112 } as const;

const scene: StoryScene = {
  id: "day13-request-response",
  title: "一問一答：request 與 response",
  alt: "左邊是 client 的筆電，右邊是 server。client 寫好 request（POST /todos、標頭、body），裝進信封送到 server；server 新增一筆「買牛奶」，寫好 response（201 Created、標頭、新的那一筆），再裝進信封送回 client。接著 client 再送 GET /todos/1，server 回 200 OK，body 是那一筆。",
  actors: [
    {
      id: "client",
      kind: "laptop",
      x: 120,
      y: 218,
      w: 92,
      text: { label: "client" },
    },
    {
      id: "server",
      kind: "server",
      x: 344,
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
      id: "request",
      kind: "card",
      x: 237,
      y: 70,
      w: 284,
      rows: 3,
      blankAfter: 2,
      text: { tag: "request（client → server）" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "response",
      kind: "card",
      x: 237,
      y: 70,
      w: 284,
      rows: 3,
      blankAfter: 2,
      tint: "pine",
      text: { tag: "response（server → client）" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "letter-out",
      kind: "envelope",
      x: WIRE.x + 26,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "letter-back",
      kind: "envelope",
      x: WIRE.x + WIRE.length - 26,
      y: WIRE.y,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "received",
      kind: "badge",
      glyph: "check",
      x: 164,
      y: 188,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption:
        "client 先寫 request 的第一行：方法＋路徑 `POST /todos`，說要做什麼、對誰做。",
      changes: [
        { actor: "request", opacity: 1, scale: 1 },
        {
          actor: "request",
          text: { r1: "POST /todos HTTP/1.1" },
          typing: true,
        },
      ],
    },
    {
      caption:
        "接著是標頭（header），說明 body 是 JSON；空一行之後是 body：要送過去的資料。",
      changes: [
        {
          actor: "request",
          text: { r2: "Content-Type: application/json" },
          typing: true,
        },
        {
          actor: "request",
          text: { r3: '{ "title": "買牛奶" }' },
          typing: true,
          at: 1500,
        },
      ],
    },
    {
      caption:
        "request 從 client 送到 server：一定是 client 先問，server 才答。",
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
      ],
    },
    {
      caption: "server 讀出 body，新增一筆資料。",
      changes: [
        { actor: "letter-out", opacity: 0, scale: 0.6 },
        { actor: "server", pulse: true },
        { actor: "server", text: { u1: { text: "1 買牛奶", tone: "ok" } } },
      ],
    },
    {
      caption:
        "server 回 response：狀態碼 `201 Created` 說明結果，body 是新的那一筆。",
      changes: [
        { actor: "response", opacity: 1, scale: 1 },
        {
          actor: "response",
          text: { r1: "HTTP/1.1 201 Created" },
          typing: true,
        },
        {
          actor: "response",
          text: {
            r2: "Content-Type: application/json",
            r3: '{ "id": 1, "title": "買牛奶", … }',
          },
          typing: true,
          at: 1500,
        },
      ],
    },
    {
      caption: "response 回到 client。一個 request 只會得到一個 response。",
      changes: [
        { actor: "response", opacity: 0, scale: 0.9, dur: 320 },
        { actor: "wire-out", opacity: 0, at: "with" },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "letter-back", opacity: 1, dur: 200 },
        { actor: "letter-back", x: WIRE.x + 26, arc: 34, dur: 1000 },
        { actor: "wire-back", tone: "none" },
        { actor: "received", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption:
        "client 再送一個 request：`GET /todos/1`，讀取 id 為 1 的那一筆。",
      changes: [
        { actor: "received", opacity: 0, scale: 0.6 },
        { actor: "letter-back", opacity: 0, at: "with" },
        { actor: "wire-back", opacity: 0, at: "with" },
        { actor: "wire-out", opacity: 1, at: "with" },
        // Reset while hidden: a fresh card and the envelope back at the client.
        {
          actor: "request",
          text: { r1: "", r2: "", r3: "" },
          at: "with",
        },
        {
          actor: "letter-out",
          x: WIRE.x + 26,
          scale: 1,
          dur: 10,
          at: "with",
        },
        { actor: "request", opacity: 1, scale: 1 },
        {
          actor: "request",
          text: { r1: "GET /todos/1 HTTP/1.1" },
          typing: true,
        },
        { actor: "letter-out", opacity: 1, dur: 200 },
        { actor: "wire-out", tone: "active", at: "with" },
        {
          actor: "letter-out",
          x: WIRE.x + WIRE.length - 26,
          arc: 34,
          dur: 1000,
        },
        { actor: "wire-out", tone: "none" },
      ],
    },
    {
      caption: "server 回 response：`200 OK`，body 是那一筆。",
      changes: [
        { actor: "request", opacity: 0, scale: 0.9, dur: 320 },
        { actor: "letter-out", opacity: 0, scale: 0.6, at: "with" },
        { actor: "response", text: { r1: "", r2: "", r3: "" }, at: "with" },
        {
          actor: "letter-back",
          x: WIRE.x + WIRE.length - 26,
          dur: 10,
          at: "with",
        },
        { actor: "response", opacity: 1, scale: 1 },
        {
          actor: "response",
          text: { r1: "HTTP/1.1 200 OK" },
          typing: true,
        },
        {
          actor: "response",
          text: { r3: '{ "id": 1, "title": "買牛奶", … }' },
          typing: true,
        },
        { actor: "wire-out", opacity: 0 },
        { actor: "wire-back", opacity: 1, tone: "active", at: "with" },
        { actor: "letter-back", opacity: 1, dur: 200 },
        { actor: "letter-back", x: WIRE.x + 26, arc: 34, dur: 1000 },
        { actor: "wire-back", tone: "none" },
        { actor: "received", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
