// Day 15, 「從端點表到程式」: every row of the Day 13 endpoint table becomes a
// handler, and each handler calls one TodoService method. The rows are built
// one per beat: endpoint on the left, its CRUD letter and service method on
// the right. Both reads share one card.

import type { StoryScene } from "../types.ts";

// Endpoint pills on the left, CRUD cards on the right, arrows between.
const PILL = { x: 150, w: 148 } as const;
const ARROW = { x: 227, dx: 24 } as const;
const CARD = { x: 328, w: 148 } as const;

const scene: StoryScene = {
  id: "day15-endpoints-to-service",
  title: "端點表變成程式",
  alt: "左邊一列列出現五個端點，右邊是它對應的 CRUD 與 TodoService 方法：POST /todos 是 C，呼叫 service.add；GET /todos 與 GET /todos/:id 都是 R，呼叫 service.list 與 service.get；PATCH /todos/:id 是 U，呼叫 service.rename、complete、reopen；DELETE /todos/:id 是 D，呼叫 service.remove。",
  height: 350,
  floor: null,
  actors: [
    // Create
    {
      id: "post",
      kind: "pill",
      x: PILL.x,
      y: 38,
      w: PILL.w,
      tint: "foam",
      text: { t: "POST /todos" },
      opacity: 0,
    },
    {
      id: "to-create",
      kind: "arrow",
      x: ARROW.x,
      y: 38,
      dx: ARROW.dx,
      dy: 0,
      opacity: 0,
    },
    {
      id: "create",
      kind: "card",
      x: CARD.x,
      y: 38,
      w: CARD.w,
      rows: 1,
      tint: "iris",
      text: { tag: "C：Create", r1: "service.add" },
      opacity: 0,
      scale: 0.94,
    },
    // Read: two endpoints share one card.
    {
      id: "get-all",
      kind: "pill",
      x: PILL.x,
      y: 110,
      w: PILL.w,
      tint: "foam",
      text: { t: "GET /todos" },
      opacity: 0,
    },
    {
      id: "to-read-all",
      kind: "arrow",
      x: ARROW.x,
      y: 110,
      dx: ARROW.dx,
      dy: 8,
      opacity: 0,
    },
    {
      id: "get-one",
      kind: "pill",
      x: PILL.x,
      y: 144,
      w: PILL.w,
      tint: "foam",
      text: { t: "GET /todos/:id" },
      opacity: 0,
    },
    {
      id: "to-read-one",
      kind: "arrow",
      x: ARROW.x,
      y: 144,
      dx: ARROW.dx,
      dy: -8,
      opacity: 0,
    },
    {
      id: "read",
      kind: "card",
      x: CARD.x,
      y: 127,
      w: CARD.w,
      rows: 2,
      tint: "iris",
      text: { tag: "R：Read", r1: "service.list" },
      opacity: 0,
      scale: 0.94,
    },
    // Update
    {
      id: "patch",
      kind: "pill",
      x: PILL.x,
      y: 227,
      w: PILL.w,
      tint: "foam",
      text: { t: "PATCH /todos/:id" },
      opacity: 0,
    },
    {
      id: "to-update",
      kind: "arrow",
      x: ARROW.x,
      y: 227,
      dx: ARROW.dx,
      dy: 0,
      opacity: 0,
    },
    {
      id: "update",
      kind: "card",
      x: CARD.x,
      y: 227,
      w: CARD.w,
      rows: 2,
      tint: "iris",
      text: {
        tag: "U：Update",
        r1: "service.rename／",
        r2: "complete／reopen",
      },
      opacity: 0,
      scale: 0.94,
    },
    // Delete
    {
      id: "delete",
      kind: "pill",
      x: PILL.x,
      y: 314,
      w: PILL.w,
      tint: "foam",
      text: { t: "DELETE /todos/:id" },
      opacity: 0,
    },
    {
      id: "to-delete",
      kind: "arrow",
      x: ARROW.x,
      y: 314,
      dx: ARROW.dx,
      dy: 0,
      opacity: 0,
    },
    {
      id: "remove",
      kind: "card",
      x: CARD.x,
      y: 314,
      w: CARD.w,
      rows: 1,
      tint: "iris",
      text: { tag: "D：Delete", r1: "service.remove" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption:
        "端點表的每一列變成一個 handler：`POST /todos` 是 C，呼叫 `service.add`。",
      changes: [
        { actor: "post", opacity: 1 },
        { actor: "to-create", opacity: 1 },
        { actor: "create", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`GET /todos` 是 R（Read），呼叫 `service.list`。",
      changes: [
        { actor: "get-all", opacity: 1 },
        { actor: "to-read-all", opacity: 1 },
        { actor: "read", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`GET /todos/:id` 也是 R：讀取一筆，呼叫 `service.get`。",
      changes: [
        { actor: "get-one", opacity: 1 },
        { actor: "to-read-one", opacity: 1 },
        {
          actor: "read",
          text: { r1: "service.list／", r2: "service.get" },
          typing: true,
        },
      ],
    },
    {
      caption: "`PATCH /todos/:id` 是 U（Update）：改名、完成或改回未完成。",
      changes: [
        { actor: "patch", opacity: 1 },
        { actor: "to-update", opacity: 1 },
        { actor: "update", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "`DELETE /todos/:id` 是 D（Delete），呼叫 `service.remove`。",
      changes: [
        { actor: "delete", opacity: 1 },
        { actor: "to-delete", opacity: 1 },
        { actor: "remove", opacity: 1, scale: 1 },
      ],
    },
    {
      caption:
        "同一個路徑配上不同方法，就是不同的動作：`GET` 是讀取，`DELETE` 是刪除。",
      changes: [
        { actor: "get-one", tone: "active", pulse: true },
        { actor: "delete", tone: "active", pulse: true, at: "with" },
      ],
    },
  ],
};

export default scene;
