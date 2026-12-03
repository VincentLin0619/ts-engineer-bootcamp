// Day 17, 「discriminated union 與 Result」: `if (result.ok)` splits
// `Result<number, string>` in two. On the `true` side the type narrows to
// `{ ok: true; value: number }` and only `result.value` can be read; on the
// `false` side it narrows to `{ ok: false; error: string }` and only
// `result.error` can be read.

import type { StoryScene } from "../types.ts";

const scene: StoryScene = {
  id: "day17-result-if-ok",
  title: "if (result.ok) 的兩邊",
  alt: "上方是型別 Result<number, string> 的 result，還不知道成功或失敗。用 if (result.ok) 分成兩邊：true 的那一邊縮小成 { ok: true; value: number }，可以讀 result.value、沒有 result.error；false 的那一邊縮小成 { ok: false; error: string }，可以讀 result.error、沒有 result.value。",
  height: 330,
  floor: null,
  actors: [
    {
      id: "result",
      kind: "card",
      x: 240,
      y: 40,
      w: 290,
      rows: 1,
      tint: "iris",
      text: { tag: "成功或失敗，還不知道" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-if",
      kind: "arrow",
      x: 240,
      y: 76,
      dx: 0,
      dy: 22,
      opacity: 0,
    },
    {
      id: "check",
      kind: "pill",
      x: 240,
      y: 112,
      w: 130,
      tint: "gold",
      text: { t: "if (result.ok)" },
      opacity: 0,
    },
    // The true side.
    {
      id: "to-true",
      kind: "arrow",
      x: 206,
      y: 130,
      dx: -56,
      dy: 32,
      opacity: 0,
    },
    // Branch labels sit outside the fork, clear of the slanted lines.
    {
      id: "true-label",
      kind: "label",
      x: 172,
      y: 136,
      size: 13,
      anchor: "end",
      text: { t: "true" },
      opacity: 0,
    },
    {
      id: "ok-type",
      kind: "card",
      x: 120,
      y: 208,
      w: 196,
      rows: 2,
      tint: "foam",
      text: { tag: "縮小成" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-ok-reads",
      kind: "arrow",
      x: 120,
      y: 255,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "ok-can",
      kind: "label",
      x: 120,
      y: 292,
      size: 14,
      text: { t: { text: "可以讀 result.value", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "ok-cannot",
      kind: "label",
      x: 120,
      y: 314,
      size: 14,
      text: { t: "沒有 result.error" },
      opacity: 0,
    },
    // The false side.
    {
      id: "to-false",
      kind: "arrow",
      x: 274,
      y: 130,
      dx: 56,
      dy: 32,
      opacity: 0,
    },
    {
      id: "false-label",
      kind: "label",
      x: 308,
      y: 136,
      size: 13,
      anchor: "start",
      text: { t: "false" },
      opacity: 0,
    },
    {
      id: "fail-type",
      kind: "card",
      x: 360,
      y: 208,
      w: 196,
      rows: 2,
      tint: "love",
      text: { tag: "縮小成" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "to-fail-reads",
      kind: "arrow",
      x: 360,
      y: 255,
      dx: 0,
      dy: 20,
      opacity: 0,
    },
    {
      id: "fail-can",
      kind: "label",
      x: 360,
      y: 292,
      size: 14,
      text: { t: { text: "可以讀 result.error", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "fail-cannot",
      kind: "label",
      x: 360,
      y: 314,
      size: 14,
      text: { t: "沒有 result.value" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption:
        "`result` 的型別是 `Result<number, string>`：成功或失敗，還不知道。",
      changes: [
        { actor: "result", opacity: 1, scale: 1 },
        {
          actor: "result",
          text: { r1: "result: Result<number, string>" },
          typing: true,
        },
      ],
    },
    {
      caption: "用 `if (result.ok)` 檢查判別屬性 `ok`。",
      changes: [
        { actor: "to-if", opacity: 1 },
        { actor: "check", opacity: 1 },
        { actor: "check", pulse: true },
      ],
    },
    {
      caption: "`true` 的那一邊，型別縮小成 `{ ok: true; value: number }`。",
      changes: [
        { actor: "to-true", opacity: 1 },
        { actor: "true-label", opacity: 1, at: "with" },
        { actor: "ok-type", opacity: 1, scale: 1 },
        {
          actor: "ok-type",
          text: { r1: "{ ok: true;", r2: "value: number }" },
          typing: true,
        },
      ],
    },
    {
      caption: "所以這裡可以讀 `result.value`，沒有 `result.error`。",
      changes: [
        { actor: "to-ok-reads", opacity: 1 },
        { actor: "ok-can", opacity: 1 },
        { actor: "ok-cannot", opacity: 1, tone: "dim", at: 500 },
      ],
    },
    {
      caption: "`false` 的那一邊，縮小成 `{ ok: false; error: string }`。",
      changes: [
        { actor: "to-false", opacity: 1 },
        { actor: "false-label", opacity: 1, at: "with" },
        { actor: "fail-type", opacity: 1, scale: 1 },
        {
          actor: "fail-type",
          text: { r1: "{ ok: false;", r2: "error: string }" },
          typing: true,
        },
      ],
    },
    {
      caption: "這裡反過來：可以讀 `result.error`，沒有 `result.value`。",
      changes: [
        { actor: "to-fail-reads", opacity: 1 },
        { actor: "fail-can", opacity: 1 },
        { actor: "fail-cannot", opacity: 1, tone: "dim", at: 500 },
      ],
    },
  ],
};

export default scene;
