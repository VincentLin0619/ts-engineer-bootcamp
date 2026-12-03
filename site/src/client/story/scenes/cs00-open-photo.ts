// CS 00, 「現在的電腦裡有什麼」: what happens when you double-click a photo.
// The click is the input; the computer finds the file on the SSD, copies it
// into memory (RAM), the CPU decodes it into a picture, and the picture is
// sent to the screen. The file on the SSD stays where it was.

import type { StoryScene } from "../types.ts";

const SSD = { x: 72, y: 92 } as const;
const IN_MEM = { x: 236, y: 122 } as const;
const IN_CPU = { x: 410, y: 122 } as const;
const SCREEN = { x: 290, y: 228 } as const;

const scene: StoryScene = {
  id: "cs00-open-photo",
  title: "打開一張照片",
  alt: "下方是你和筆電，螢幕上有一個照片檔。你點兩下之後，箭頭往左上到 SSD，SSD 裡找到照片檔；複製一份放進記憶體；記憶體再交給 CPU，CPU 把檔案解碼成畫面；畫面送回筆電螢幕，照片顯示出來。",
  actors: [
    { id: "you", kind: "person", x: 160, y: 226, text: { label: "你" } },
    { id: "laptop", kind: "laptop", x: 290, y: 231, w: 100 },
    {
      id: "screen",
      kind: "pill",
      ...SCREEN,
      w: 62,
      tint: "gold",
      text: { t: "照片檔" },
    },
    {
      id: "a-ask",
      kind: "arrow",
      x: 244,
      y: 194,
      dx: -130,
      dy: -82,
      opacity: 0,
    },
    {
      id: "ask-label",
      kind: "label",
      x: 168,
      y: 172,
      size: 13,
      anchor: "end",
      text: { t: "電腦收到指令" },
      opacity: 0,
    },
    {
      id: "ssd",
      kind: "database",
      x: 72,
      y: 84,
      text: { label: "SSD" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "ssd-file",
      kind: "pill",
      ...SSD,
      w: 62,
      tint: "gold",
      text: { t: "照片檔" },
      opacity: 0,
    },
    {
      id: "a-copy",
      kind: "arrow",
      x: 116,
      y: 72,
      dx: 60,
      dy: 0,
      text: { t: "複製一份" },
      opacity: 0,
    },
    {
      id: "mem",
      kind: "box",
      icon: "cube",
      tint: "foam",
      x: 236,
      y: 72,
      w: 112,
      text: { t: "記憶體" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "mem-file",
      kind: "pill",
      ...SSD,
      w: 62,
      tint: "gold",
      text: { t: "照片檔" },
      opacity: 0,
    },
    {
      id: "a-cpu",
      kind: "arrow",
      x: 294,
      y: 72,
      dx: 56,
      dy: 0,
      text: { t: "交給 CPU" },
      opacity: 0,
    },
    {
      id: "cpu",
      kind: "box",
      icon: "gear",
      x: 410,
      y: 72,
      w: 100,
      text: { t: "CPU" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "work",
      kind: "pill",
      ...IN_MEM,
      w: 62,
      tint: "gold",
      text: { t: "照片檔" },
      opacity: 0,
    },
    {
      id: "a-screen",
      kind: "arrow",
      x: 396,
      y: 140,
      dx: -50,
      dy: 56,
      text: { t: "送到螢幕" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "你在電腦上點兩下照片：這是輸入。",
      changes: [
        { actor: "you", pulse: true },
        { actor: "screen", tone: "active", pulse: true },
      ],
    },
    {
      caption: "電腦收到指令，到 SSD（儲存裝置）找到照片檔。",
      changes: [
        { actor: "screen", tone: "none" },
        { actor: "a-ask", opacity: 1, tone: "active", at: "with" },
        { actor: "ask-label", opacity: 1, at: "with" },
        { actor: "ssd", opacity: 1, scale: 1 },
        { actor: "ssd-file", opacity: 1, tone: "active" },
      ],
    },
    {
      caption: "複製一份放進記憶體（RAM），SSD 裡的照片檔還在。",
      changes: [
        { actor: "a-ask", tone: "none" },
        { actor: "ssd-file", tone: "none", at: "with" },
        { actor: "a-copy", opacity: 1, tone: "active" },
        { actor: "mem", opacity: 1, scale: 1, at: "with" },
        { actor: "mem-file", opacity: 1, dur: 200 },
        { actor: "mem-file", ...IN_MEM, arc: 24, dur: 900 },
      ],
    },
    {
      caption: "記憶體把檔案交給 CPU，CPU 把它解碼成畫面。",
      focus: ["a-cpu", "cpu", "work"],
      changes: [
        { actor: "a-copy", tone: "none" },
        { actor: "a-cpu", opacity: 1, tone: "active", at: "with" },
        { actor: "cpu", opacity: 1, scale: 1, tone: "active" },
        { actor: "work", opacity: 1, dur: 200 },
        { actor: "work", ...IN_CPU, dur: 900 },
        { actor: "work", text: { t: "畫面" }, tone: "active" },
      ],
    },
    {
      caption: "畫面送到螢幕，照片顯示出來：這是輸出。",
      changes: [
        { actor: "a-cpu", tone: "none" },
        { actor: "cpu", tone: "none", at: "with" },
        { actor: "a-screen", opacity: 1, tone: "active" },
        { actor: "work", ...SCREEN, dur: 900 },
        { actor: "screen", text: { t: "照片" }, tone: "ok" },
        { actor: "work", opacity: 0, at: "with" },
      ],
    },
  ],
};

export default scene;
