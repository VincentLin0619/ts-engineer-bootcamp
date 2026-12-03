// Day 08, 「this：點號左邊的那個實例」: the one complete() method called by
// two instances. milk.complete() runs `this.#done = true` with this = milk
// and changes milk's #done; report.complete() runs the same line with
// this = report and changes report's #done.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day08-this-caller",
  title: "this 是誰，由誰呼叫決定",
  alt: "上方左右是 milk.complete() 與 report.complete() 兩個呼叫，都指向中間同一個 complete() 的內容 this.#done = true。milk 呼叫時 this 是 milk，下方左邊 milk 的 #done 變成 true；report 呼叫時 this 是 report，下方右邊 report 的 #done 變成 true。",
  floor: null,
  actors: [
    {
      id: "call-milk",
      kind: "pill",
      x: 110,
      y: 30,
      w: 132,
      text: { t: "milk.complete()" },
      opacity: 0,
    },
    {
      id: "call-report",
      kind: "pill",
      x: 370,
      y: 30,
      w: 150,
      text: { t: "report.complete()" },
      opacity: 0,
    },
    {
      id: "this-milk",
      kind: "arrow",
      x: 140,
      y: 46,
      dx: 56,
      dy: 58,
      side: "left",
      text: { t: "this 是 milk" },
      opacity: 0,
    },
    {
      id: "this-report",
      kind: "arrow",
      x: 340,
      y: 46,
      dx: -56,
      dy: 58,
      side: "right",
      text: { t: "this 是 report" },
      opacity: 0,
    },
    {
      id: "method",
      kind: "card",
      x: 240,
      y: 138,
      w: 190,
      rows: 1,
      tint: "iris",
      text: { tag: "complete() 的內容", r1: "this.#done = true" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-milk",
      kind: "arrow",
      x: 200,
      y: 174,
      dx: -40,
      dy: 40,
      side: "left",
      text: { t: "由 milk 呼叫時" },
      opacity: 0,
    },
    {
      id: "to-report",
      kind: "arrow",
      x: 280,
      y: 174,
      dx: 40,
      dy: 40,
      side: "right",
      text: { t: "由 report 呼叫時" },
      opacity: 0,
    },
    {
      id: "milk",
      kind: "card",
      x: 110,
      y: 250,
      w: 150,
      rows: 1,
      text: { tag: "milk 的資料", r1: "#done: false" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "report",
      kind: "card",
      x: 370,
      y: 250,
      w: 150,
      rows: 1,
      text: { tag: "report 的資料", r1: "#done: false" },
      opacity: 0,
      scale: 0.94,
    },
  ],
  beats: [
    {
      caption:
        "呼叫 `milk.complete()`：方法裡的 `this` 就是點號左邊的 `milk`。",
      changes: [
        { actor: "call-milk", opacity: 1, tone: "active" },
        { actor: "this-milk", opacity: 1, tone: "active" },
        { actor: "method", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "執行 `this.#done = true`：改到的是 `milk` 的 `#done`。",
      changes: [
        {
          actor: "method",
          text: { r1: { text: "this.#done = true", tone: "active" } },
        },
        { actor: "to-milk", opacity: 1, tone: "active" },
        { actor: "milk", opacity: 1, scale: 1 },
        {
          actor: "milk",
          text: { r1: { text: "#done: true", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "換成呼叫 `report.complete()`：這次 `this` 是 `report`。",
      focus: ["call-report", "method"],
      changes: [
        { actor: "call-milk", tone: "dim" },
        { actor: "this-milk", tone: "dim", at: "with" },
        { actor: "to-milk", tone: "dim", at: "with" },
        { actor: "method", text: { r1: "this.#done = true" }, at: "with" },
        { actor: "call-report", opacity: 1, tone: "active" },
        { actor: "this-report", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "同一段 `this.#done = true`，這次改到的是 `report` 的 `#done`。",
      changes: [
        {
          actor: "method",
          text: { r1: { text: "this.#done = true", tone: "active" } },
        },
        { actor: "to-report", opacity: 1, tone: "active" },
        { actor: "report", opacity: 1, scale: 1 },
        {
          actor: "report",
          text: { r1: { text: "#done: true", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "同一段程式改到誰，由「誰呼叫」決定。",
      focus: ["method"],
      changes: [
        { actor: "call-milk", tone: "none" },
        { actor: "this-milk", tone: "none", at: "with" },
        { actor: "to-milk", tone: "none", at: "with" },
        { actor: "call-report", tone: "none", at: "with" },
        { actor: "this-report", tone: "none", at: "with" },
        { actor: "to-report", tone: "none", at: "with" },
        { actor: "method", text: { r1: "this.#done = true" }, at: "with" },
        { actor: "method", pulse: true },
      ],
    },
  ],
};

export default scene;
