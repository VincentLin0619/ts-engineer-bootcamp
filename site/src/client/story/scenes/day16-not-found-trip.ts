// Day 16, 「一個錯誤從丟出到變成 404」: the round trip of `GET /todos/99`.
// The request reaches http-api.ts, `parseId` turns the text into a number,
// the calls go down to TodoService and SqliteTodoRepository, `undefined`
// comes back, TodoService throws TodoNotFoundError, and `error(error)` hands
// it to `toErrorResponse`, which answers 404. Calls go down on the right
// (solid arrows), answers come back up on the left (dashed arrows), like the
// lesson's sequence diagram.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day16-not-found-trip",
  title: "GET /todos/99 的來回",
  alt: "左上是 client，右邊由上到下是 http-api.ts、TodoService、SqliteTodoRepository。client 送出 GET /todos/99，parseId 把文字 99 轉成數字，get(99) 與 findById(99) 一路往下；Repository 回傳 undefined，TodoService 丟出 TodoNotFoundError 往上傳，error(error) 交給 toErrorResponse，最後回 404 給 client。",
  height: 320,
  floor: null,
  actors: [
    {
      id: "client",
      kind: "laptop",
      x: 56,
      y: 50,
      w: 72,
      text: { label: "client" },
    },
    {
      id: "request",
      kind: "arrow",
      x: 112,
      y: 36,
      dx: 94,
      dy: 0,
      tint: "foam",
      text: { t: "GET /todos/99" },
      opacity: 0,
    },
    {
      id: "http",
      kind: "file",
      x: 322,
      y: 56,
      w: 220,
      rows: 2,
      text: { name: "http-api.ts", badge: "TS" },
    },
    {
      id: "service",
      kind: "box",
      icon: "gear",
      x: 322,
      y: 170,
      w: 216,
      text: { t: "TodoService" },
    },
    {
      id: "repo",
      kind: "box",
      icon: "db",
      x: 322,
      y: 272,
      w: 216,
      text: { t: "SqliteTodoRepository" },
    },
    // Calls going down.
    {
      id: "get",
      kind: "arrow",
      x: 380,
      y: 106,
      dx: 0,
      dy: 36,
      tint: "foam",
      text: { t: "get(99)" },
      opacity: 0,
    },
    {
      id: "find",
      kind: "arrow",
      x: 380,
      y: 198,
      dx: 0,
      dy: 46,
      tint: "foam",
      text: { t: "findById(99)" },
      opacity: 0,
    },
    // Answers coming back up.
    {
      id: "back-repo",
      kind: "arrow",
      dashed: true,
      x: 250,
      y: 244,
      dx: 0,
      dy: -46,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "undefined",
      kind: "label",
      x: 238,
      y: 225,
      size: 13,
      mono: true,
      anchor: "end",
      text: { t: "undefined" },
      opacity: 0,
    },
    {
      id: "back-service",
      kind: "arrow",
      dashed: true,
      x: 250,
      y: 142,
      dx: 0,
      dy: -36,
      tint: "love",
      opacity: 0,
    },
    {
      id: "thrown",
      kind: "pill",
      x: 163,
      y: 128,
      w: 146,
      tint: "love",
      text: { t: "TodoNotFoundError" },
      opacity: 0,
      scale: 0.6,
    },
    // The response back to the client.
    {
      id: "response",
      kind: "arrow",
      dashed: true,
      x: 206,
      y: 66,
      dx: -94,
      dy: 0,
      tint: "pine",
      opacity: 0,
    },
    {
      id: "status",
      kind: "pill",
      x: 159,
      y: 90,
      w: 60,
      tint: "pine",
      text: { t: "404" },
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "client 送出 `GET /todos/99`：網址裡的 `99` 還只是文字。",
      changes: [
        { actor: "request", opacity: 1 },
        { actor: "http", pulse: true },
      ],
    },
    {
      caption: "`parseId` 先把文字 `99` 轉成數字 `99`。",
      changes: [
        {
          actor: "http",
          text: { l1: { text: 'parseId("99") → 99', tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "http-api.ts 呼叫 `TodoService` 的 `get(99)`。",
      changes: [
        { actor: "http", text: { l1: 'parseId("99") → 99' } },
        { actor: "get", opacity: 1, at: "with" },
        { actor: "service", tone: "active", pulse: true },
      ],
    },
    {
      caption: "`TodoService` 再呼叫 Repository 的 `findById(99)`。",
      changes: [
        { actor: "service", tone: "none" },
        { actor: "find", opacity: 1, at: "with" },
        { actor: "repo", tone: "active", pulse: true },
      ],
    },
    {
      caption: "沒有第 99 筆，`findById` 回傳 `undefined`。",
      changes: [
        { actor: "repo", tone: "none" },
        { actor: "back-repo", opacity: 1, at: "with" },
        { actor: "undefined", opacity: 1 },
      ],
    },
    {
      caption: "`TodoService` 丟出 `TodoNotFoundError`，錯誤一路往上傳。",
      changes: [
        { actor: "back-service", opacity: 1 },
        { actor: "thrown", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "`error(error)` 接住錯誤，交給 `toErrorResponse` 決定狀態碼。",
      changes: [
        {
          actor: "http",
          text: { l2: { text: "toErrorResponse(error)", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption:
        "回 `404` 給 client，body 是 error 訊息；handler 裡沒寫 `try`／`catch`。",
      changes: [
        { actor: "http", text: { l2: "toErrorResponse(error)" } },
        { actor: "response", opacity: 1, at: "with" },
        { actor: "status", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
