// CS 00, 「馮紐曼架構」: the one thing a CPU repeats all day. Fetch the next
// instruction from memory, work out what it is, execute it and write the
// result back, then fetch the next one. Memory is a column of slots on the
// left; the instruction being handled travels around the loop as a pill.

import type { StoryScene } from "../types.ts";

const SLOT_X = 50;
// Where the travelling instruction waits beside each step of the loop.
const AT = {
  fetch: { x: 268, y: 100 },
  decode: { x: 404, y: 146 },
  execute: { x: 150, y: 146 },
} as const;

const scene: StoryScene = {
  id: "cs00-fetch-execute",
  title: "CPU 一直重複的三件事",
  alt: "左邊是記憶體的三格：指令 1、指令 2、一格空的。右邊三個方塊繞成一圈：拿指令（從記憶體讀出指令 1）、看懂指令（這是加法？還是搬資料？）、執行（算出結果，寫回記憶體的空格）；箭頭依序寫著讀到了、知道要做什麼、做完這一個，最後回到拿指令，換拿指令 2。",
  floor: null,
  actors: [
    {
      id: "mem-label",
      kind: "label",
      x: SLOT_X,
      y: 40,
      size: 14,
      text: { t: "記憶體" },
    },
    {
      id: "c1",
      kind: "cell",
      x: SLOT_X,
      y: 84,
      w: 72,
      text: { v: "指令 1" },
    },
    {
      id: "c2",
      kind: "cell",
      x: SLOT_X,
      y: 134,
      w: 72,
      text: { v: "指令 2" },
    },
    { id: "c3", kind: "cell", x: SLOT_X, y: 184, w: 72 },
    {
      id: "fetch",
      kind: "box",
      icon: "entry",
      x: 262,
      y: 46,
      w: 112,
      text: { t: "拿指令" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a1",
      kind: "arrow",
      x: 300,
      y: 74,
      dx: 68,
      dy: 96,
      opacity: 0,
    },
    {
      id: "a1-label",
      kind: "label",
      x: 346,
      y: 114,
      size: 13,
      anchor: "start",
      text: { t: "讀到了" },
      opacity: 0,
    },
    {
      id: "decode",
      kind: "box",
      icon: "branch",
      x: 392,
      y: 196,
      w: 124,
      text: { t: "看懂指令" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "which",
      kind: "bubble",
      x: 392,
      y: 262,
      w: 162,
      text: { t: "加法？還是搬資料？" },
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "a2",
      kind: "arrow",
      x: 328,
      y: 196,
      dx: -100,
      dy: 0,
      text: { t: "知道要做什麼" },
      opacity: 0,
    },
    {
      id: "execute",
      kind: "box",
      icon: "gear",
      x: 178,
      y: 196,
      w: 96,
      text: { t: "執行" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "a3",
      kind: "arrow",
      x: 196,
      y: 170,
      dx: 46,
      dy: -96,
      opacity: 0,
    },
    {
      id: "a3-label",
      kind: "label",
      x: 206,
      y: 114,
      size: 13,
      anchor: "end",
      text: { t: "做完這一個" },
      opacity: 0,
    },
    {
      id: "token",
      kind: "pill",
      x: SLOT_X,
      y: 84,
      w: 64,
      text: { t: "指令 1" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "拿指令：從記憶體讀出下一個指令。",
      changes: [
        { actor: "c1", tone: "active" },
        { actor: "fetch", opacity: 1, scale: 1, tone: "active" },
        { actor: "token", opacity: 1, dur: 200 },
        { actor: "token", ...AT.fetch, arc: 30, dur: 900 },
      ],
    },
    {
      caption: "看懂指令：這是加法？還是搬資料？",
      focus: ["a1", "decode", "which"],
      changes: [
        { actor: "fetch", tone: "none" },
        { actor: "a1", opacity: 1, tone: "active" },
        { actor: "a1-label", opacity: 1, at: "with" },
        { actor: "token", ...AT.decode, dur: 700 },
        { actor: "decode", opacity: 1, scale: 1, tone: "active" },
        { actor: "which", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "執行：照這個指令算出結果。",
      focus: ["a2", "execute", "token"],
      changes: [
        { actor: "which", opacity: 0, scale: 0.6 },
        { actor: "decode", tone: "none", at: "with" },
        { actor: "a1", tone: "none", at: "with" },
        { actor: "a2", opacity: 1, tone: "active" },
        { actor: "token", ...AT.execute, dur: 900 },
        { actor: "execute", opacity: 1, scale: 1, tone: "active" },
        { actor: "token", text: { t: "結果" }, tone: "ok" },
      ],
    },
    {
      caption: "把算出的結果寫回記憶體。",
      changes: [
        { actor: "a2", tone: "none" },
        { actor: "token", x: SLOT_X, y: 184, arc: 24, dur: 900 },
        { actor: "c3", text: { v: "結果" }, tone: "ok" },
        { actor: "token", opacity: 0, at: "with" },
      ],
    },
    {
      caption: "做完這一個，再拿下一個指令。CPU 每秒可以重複幾十億次。",
      changes: [
        { actor: "execute", tone: "none" },
        { actor: "c1", tone: "none", at: "with" },
        { actor: "a3", opacity: 1, tone: "active" },
        { actor: "a3-label", opacity: 1, at: "with" },
        { actor: "fetch", tone: "active", pulse: true },
        { actor: "c2", tone: "active", at: "with" },
      ],
    },
  ],
};

export default scene;
