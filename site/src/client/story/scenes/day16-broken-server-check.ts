// Day 16, 「測試在檢查什麼：用壞掉的 server 證明」: one check runs against two
// servers. Against the correct server it passes; against the one written
// wrong on purpose it fails, which proves the check can catch a bug. The
// check is exercise 02's `checkMissingNoteIs404` (`GET /notes/999`).

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day16-broken-server-check",
  title: "用壞掉的 server 證明檢查有效",
  alt: "左邊是一張檢查卡：送出 GET /notes/999，找不到的筆記要回 404。右上是正確的 server，回 404，檢查通過；右下是故意寫壞的 server，回 500，檢查失敗，證明這個檢查抓得到錯。",
  floor: null,
  actors: [
    {
      id: "check",
      kind: "card",
      x: 106,
      y: 150,
      w: 180,
      rows: 2,
      tint: "iris",
      text: { tag: "檢查：找不到的筆記" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-good",
      kind: "arrow",
      x: 200,
      y: 128,
      dx: 40,
      dy: -40,
      opacity: 0,
    },
    {
      id: "good",
      kind: "server",
      x: 300,
      y: 74,
      units: 1,
      text: { label: "正確的 server" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-bad",
      kind: "arrow",
      x: 200,
      y: 172,
      dx: 40,
      dy: 32,
      opacity: 0,
    },
    {
      id: "bad",
      kind: "server",
      x: 300,
      y: 204,
      units: 1,
      text: { label: "故意寫壞的 server" },
      opacity: 0,
      scale: 0.94,
    },
    // What the check says about each server.
    {
      id: "good-result",
      kind: "arrow",
      x: 360,
      y: 74,
      dx: 40,
      dy: 0,
      opacity: 0,
    },
    {
      id: "passed",
      kind: "badge",
      glyph: "check",
      x: 424,
      y: 74,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "passed-text",
      kind: "label",
      x: 424,
      y: 108,
      size: 15,
      text: { t: "檢查通過" },
      opacity: 0,
    },
    {
      id: "bad-result",
      kind: "arrow",
      x: 360,
      y: 204,
      dx: 40,
      dy: 0,
      opacity: 0,
    },
    {
      id: "failed",
      kind: "badge",
      glyph: "cross",
      x: 424,
      y: 204,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "failed-text",
      kind: "label",
      x: 424,
      y: 238,
      size: 15,
      text: { t: "檢查失敗" },
      opacity: 0,
    },
    {
      id: "caught",
      kind: "label",
      x: 424,
      y: 260,
      size: 13,
      text: { t: "證明它抓得到錯" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "寫一個檢查：送出 `GET /notes/999`，找不到的筆記要回 `404`。",
      changes: [
        { actor: "check", opacity: 1, scale: 1 },
        { actor: "check", text: { r1: "GET /notes/999" }, typing: true },
        { actor: "check", text: { r2: "要回 404" }, typing: true },
      ],
    },
    {
      caption: "先對正確的 server 跑一次：它回 `404`。",
      changes: [
        { actor: "to-good", opacity: 1 },
        { actor: "good", opacity: 1, scale: 1, at: "with" },
        {
          actor: "good",
          text: { u1: { text: "回 404", tone: "ok" } },
          typing: true,
        },
      ],
    },
    {
      caption: "和檢查要的一樣，檢查通過。",
      changes: [
        { actor: "good-result", opacity: 1 },
        { actor: "passed", opacity: 1, scale: 1 },
        { actor: "passed-text", opacity: 1, at: "with" },
      ],
    },
    {
      caption: "再對故意寫壞的 server 跑一次：它回 `500`。",
      changes: [
        { actor: "to-bad", opacity: 1 },
        { actor: "bad", opacity: 1, scale: 1, at: "with" },
        {
          actor: "bad",
          text: { u1: { text: "回 500", tone: "error" } },
          typing: true,
        },
      ],
    },
    {
      caption: "檢查失敗，正好證明它抓得到錯。",
      changes: [
        { actor: "bad-result", opacity: 1 },
        { actor: "failed", opacity: 1, scale: 1 },
        { actor: "failed-text", opacity: 1, at: "with" },
        { actor: "caught", opacity: 1, at: 900 },
      ],
    },
    {
      caption: "對正確的要通過、對寫壞的要失敗；兩邊都通過等於什麼都沒檢查。",
      changes: [
        { actor: "check", tone: "ok" },
        { actor: "check", pulse: true },
      ],
    },
  ],
};

export default scene;
