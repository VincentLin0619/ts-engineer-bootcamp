// CS 19, 「為什麼不用 JSON 檔就好」: two programs add a to-do item at almost
// the same time. Both read the same two items, each adds one and writes the
// whole file back, so the later write wipes out the earlier one. The items
// 買牛奶 and 寫作業 are the lesson's own example.

import type { StoryScene } from "../types.ts";

// The arrows run above the cards, between each program and the file.
const ARROW_Y = 100;

const scene: StoryScene = {
  id: "cs19-json-race",
  title: "兩個程式同時寫一個 JSON 檔",
  alt: "中間是檔案 todos.json，裡面有 2 筆。左邊的程式 A 和右邊的程式 B 先後讀出 2 筆；程式 A 加了買牛奶、寫回 3 筆，接著程式 B 加了寫作業、也寫回 3 筆，蓋掉了 A 寫的。檔案裡只剩 3 筆，買牛奶不見了。",
  floor: null,
  actors: [
    {
      id: "prog-a",
      kind: "card",
      x: 88,
      y: 180,
      w: 132,
      rows: 3,
      text: { tag: "程式 A" },
    },
    {
      id: "file",
      kind: "file",
      x: 240,
      y: 180,
      w: 156,
      rows: 3,
      text: { name: "todos.json", l1: "第 1 筆", l2: "第 2 筆" },
    },
    {
      id: "prog-b",
      kind: "card",
      x: 392,
      y: 180,
      w: 132,
      rows: 3,
      tint: "iris",
      text: { tag: "程式 B" },
    },
    {
      id: "read-a",
      kind: "arrow",
      x: 200,
      y: ARROW_Y,
      dx: -80,
      dy: 0,
      text: { t: "讀出 2 筆" },
      opacity: 0,
    },
    {
      id: "write-a",
      kind: "arrow",
      x: 120,
      y: ARROW_Y,
      dx: 80,
      dy: 0,
      text: { t: "寫回 3 筆" },
      opacity: 0,
    },
    {
      id: "read-b",
      kind: "arrow",
      x: 280,
      y: ARROW_Y,
      dx: 80,
      dy: 0,
      text: { t: "讀出 2 筆" },
      opacity: 0,
    },
    {
      id: "write-b",
      kind: "arrow",
      x: 360,
      y: ARROW_Y,
      dx: -80,
      dy: 0,
      text: { t: "寫回 3 筆" },
      opacity: 0,
    },
    {
      id: "lost",
      kind: "label",
      x: 240,
      y: 264,
      size: 14,
      text: { t: { text: "只剩 3 筆，買牛奶不見了", tone: "error" } },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "程式 A 先讀 `todos.json`：讀出 2 筆。",
      changes: [
        { actor: "read-a", opacity: 1, tone: "active" },
        {
          actor: "prog-a",
          text: { r1: "第 1 筆", r2: "第 2 筆" },
          typing: true,
        },
      ],
    },
    {
      caption: "程式 A 還沒寫回，程式 B 也來讀：一樣讀出 2 筆。",
      focus: ["read-b", "prog-b"],
      changes: [
        { actor: "read-a", tone: "dim" },
        { actor: "read-b", opacity: 1, tone: "active", at: "with" },
        {
          actor: "prog-b",
          text: { r1: "第 1 筆", r2: "第 2 筆" },
          typing: true,
        },
      ],
    },
    {
      caption: "程式 A 加了買牛奶，把 3 筆整份寫回檔案。",
      focus: ["prog-a", "write-a", "file"],
      changes: [
        { actor: "read-a", opacity: 0 },
        { actor: "read-b", tone: "dim", at: "with" },
        {
          actor: "prog-a",
          text: { r3: { text: "買牛奶", tone: "active" } },
          typing: true,
        },
        { actor: "write-a", opacity: 1, tone: "active" },
        {
          actor: "file",
          text: { l3: { text: "買牛奶", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "程式 B 加了寫作業，也寫回 3 筆：蓋掉了 A 寫的。",
      focus: ["prog-b", "write-b", "file"],
      changes: [
        { actor: "read-b", opacity: 0 },
        { actor: "write-a", tone: "dim", at: "with" },
        {
          actor: "prog-b",
          text: { r3: { text: "寫作業", tone: "active" } },
          typing: true,
        },
        { actor: "write-b", opacity: 1, tone: "active" },
        {
          actor: "file",
          text: { l3: { text: "寫作業", tone: "active" } },
          typing: true,
        },
      ],
    },
    {
      caption: "檔案裡只剩 3 筆，買牛奶不見了。兩個程式都沒有寫錯。",
      focus: ["prog-a", "file", "lost"],
      changes: [
        { actor: "write-b", tone: "dim" },
        { actor: "file", text: { l3: "寫作業" }, at: "with" },
        {
          actor: "prog-a",
          text: { r3: { text: "買牛奶", tone: "error" } },
          at: "with",
        },
        { actor: "prog-a", pulse: true },
        { actor: "lost", opacity: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
