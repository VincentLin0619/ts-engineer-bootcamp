// Day 15, 「冪等性：重送一次會怎樣」: the connection drops before the response
// arrives, so the client sends the same request again. What the server ends
// up with depends on the method: POST adds 「買牛奶」 twice, PUT replaces the
// first todo with the same content twice, DELETE finds nothing the second
// time. The server's rows show the result of each case.

import type { StoryScene } from "../types.ts";

const WIRE = { x: 176, y: 230, length: 132 } as const;
const MID = WIRE.x + WIRE.length / 2;
const AT_SERVER = WIRE.x + WIRE.length - 26;

const scene: StoryScene = {
  id: "day15-idempotent-retry",
  title: "同一個 request 送了兩次",
  alt: "左邊是 client，右邊是 server。client 送出 request，回應在半路斷掉，於是再送一次。上方卡片列出三種方法：POST /todos 讓 server 多了兩筆「買牛奶」；PUT /todos/1 把第 1 筆換成同樣的內容兩次，結果和送一次相同；DELETE /todos/1 第二次找不到，什麼都沒刪，狀態也和送一次相同。",
  actors: [
    {
      id: "client",
      kind: "laptop",
      x: 110,
      y: 222,
      w: 92,
      text: { label: "client" },
    },
    {
      id: "server",
      kind: "server",
      x: 370,
      y: 206,
      units: 2,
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
      id: "first",
      kind: "envelope",
      x: WIRE.x + 26,
      y: WIRE.y,
      opacity: 0,
    },
    {
      id: "again",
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
      y: 200,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "methods",
      kind: "card",
      x: 240,
      y: 70,
      w: 250,
      rows: 3,
      text: {
        tag: "同一個 request 送兩次，方法是？",
        r1: "POST /todos",
        r2: "PUT /todos/1",
        r3: "DELETE /todos/1",
      },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "twice",
      kind: "badge",
      glyph: "cross",
      x: 424,
      y: 162,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "same",
      kind: "badge",
      glyph: "check",
      x: 424,
      y: 162,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "not-found",
      kind: "label",
      x: 370,
      y: 146,
      size: 13,
      text: { t: "第二次找不到" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "client 送出 request，還沒收到回應就斷線了。",
      changes: [
        { actor: "first", opacity: 1, dur: 200 },
        { actor: "wire", tone: "active", at: "with" },
        { actor: "first", x: AT_SERVER, arc: 30, dur: 900 },
        { actor: "server", pulse: true },
        { actor: "wire", tone: "dim", at: "with" },
        { actor: "cut", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "client 不知道 request 有沒有送到，只好再送一次。",
      changes: [
        { actor: "again", opacity: 1, dur: 200 },
        { actor: "again", x: AT_SERVER + 6, y: WIRE.y - 10, arc: 30, dur: 900 },
        { actor: "server", pulse: true },
      ],
    },
    {
      caption:
        "安不安全要看方法是不是冪等：送一次和送很多次，server 最後的狀態一樣。",
      changes: [{ actor: "methods", opacity: 1, scale: 1 }],
    },
    {
      caption: "`POST /todos`：新增了兩筆「買牛奶」，多做了一次。",
      changes: [
        { actor: "first", opacity: 0, scale: 0.6 },
        { actor: "again", opacity: 0, scale: 0.6, at: "with" },
        {
          actor: "methods",
          text: { r1: { text: "POST /todos", tone: "active" } },
          at: "with",
        },
        { actor: "server", text: { u1: "買牛奶" } },
        { actor: "server", text: { u2: { text: "買牛奶", tone: "error" } } },
        { actor: "twice", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption:
        "`PUT /todos/1`：第 1 筆被整筆換成同樣的內容兩次，和送一次相同。",
      changes: [
        {
          actor: "methods",
          text: {
            r1: "POST /todos",
            r2: { text: "PUT /todos/1", tone: "active" },
          },
        },
        { actor: "twice", opacity: 0, scale: 0.6, at: "with" },
        { actor: "server", text: { u1: "第 1 筆", u2: "" }, at: "with" },
        { actor: "server", pulse: true },
        { actor: "server", text: { u1: { text: "第 1 筆", tone: "ok" } } },
        { actor: "same", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption:
        "`DELETE /todos/1`：第二次找不到，什麼都沒刪，狀態和送一次相同。",
      changes: [
        {
          actor: "methods",
          text: {
            r2: "PUT /todos/1",
            r3: { text: "DELETE /todos/1", tone: "active" },
          },
        },
        { actor: "server", text: { u1: "第 1 筆" }, at: "with" },
        { actor: "server", text: { u1: { text: "已刪除", tone: "dim" } } },
        { actor: "not-found", opacity: 1 },
        { actor: "same", pulse: true, at: "with" },
      ],
    },
    {
      caption:
        "只有冪等的 request 能自動重送。`POST` 要先確認上一次有沒有成功。",
      changes: [
        {
          actor: "methods",
          text: {
            r1: { text: "POST /todos", tone: "error" },
            r2: { text: "PUT /todos/1", tone: "ok" },
            r3: { text: "DELETE /todos/1", tone: "ok" },
          },
        },
      ],
    },
  ],
};

export default scene;
