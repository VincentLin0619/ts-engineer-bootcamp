// CS 17, 「垃圾回收：館員定期巡視」: the lesson's object graph. The root
// (a variable on a sheet) refers to A, A to B and C; D and E point at each
// other and nothing else points at them. Reference counting sees 1 on both
// and never frees them; mark and sweep walks from the root, marks A, B and
// C, and frees the unmarked D and E.

import type { StoryScene } from "../types.ts";

const A = { x: 262, y: 86 } as const;
const B = { x: 382, y: 46 } as const;
const C = { x: 382, y: 126 } as const;
const D = { x: 220, y: 236 } as const;
const E = { x: 360, y: 236 } as const;

const scene: StoryScene = {
  id: "cs17-mark-and-sweep",
  title: "從根走得到的，才留下",
  alt: "根是筆記紙上的變數，它參考物件 A，A 參考 B 和 C。下面的 D 和 E 互相參考，外面沒有人指著它們，參考計數都是 1。標記清除從根出發，替 A、B、C 做記號，最後收回沒有記號的 D 和 E。",
  floor: null,
  actors: [
    {
      id: "root",
      kind: "box",
      icon: "file",
      x: 122,
      y: A.y,
      w: 104,
      text: { t: "根" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "root-note",
      kind: "label",
      x: 122,
      y: 130,
      size: 13,
      text: { t: "筆記紙上的變數" },
      opacity: 0,
    },
    { id: "a", kind: "node", ...A, text: { t: "A" }, opacity: 0, scale: 0.6 },
    { id: "b", kind: "node", ...B, text: { t: "B" }, opacity: 0, scale: 0.6 },
    { id: "c", kind: "node", ...C, text: { t: "C" }, opacity: 0, scale: 0.6 },
    { id: "d", kind: "node", ...D, text: { t: "D" }, opacity: 0, scale: 0.6 },
    { id: "e", kind: "node", ...E, text: { t: "E" }, opacity: 0, scale: 0.6 },
    {
      id: "root-a",
      kind: "arrow",
      x: 178,
      y: A.y,
      dx: 54,
      dy: 0,
      text: { t: "參考" },
      opacity: 0,
    },
    { id: "a-b", kind: "arrow", x: 288, y: 78, dx: 68, dy: -23, opacity: 0 },
    { id: "a-c", kind: "arrow", x: 288, y: 95, dx: 68, dy: 23, opacity: 0 },
    {
      id: "d-e",
      kind: "arrow",
      x: D.x + 23,
      y: D.y - 12,
      dx: E.x - D.x - 48,
      dy: 0,
      opacity: 0,
    },
    {
      id: "e-d",
      kind: "arrow",
      x: E.x - 23,
      y: E.y + 12,
      dx: -(E.x - D.x - 48),
      dy: 0,
      opacity: 0,
    },
    {
      id: "count-d",
      kind: "label",
      x: D.x,
      y: 282,
      size: 13,
      text: { t: { text: "計數 1", tone: "error" } },
      opacity: 0,
    },
    {
      id: "count-e",
      kind: "label",
      x: E.x,
      y: 282,
      size: 13,
      text: { t: { text: "計數 1", tone: "error" } },
      opacity: 0,
    },
    {
      id: "mark-a",
      kind: "badge",
      glyph: "check",
      // Top left: the arrows to B and C leave from the right.
      x: A.x - 20,
      y: A.y - 20,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "mark-b",
      kind: "badge",
      glyph: "check",
      x: B.x + 20,
      y: B.y - 20,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "mark-c",
      kind: "badge",
      glyph: "check",
      x: C.x + 20,
      y: C.y - 20,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "swept",
      kind: "label",
      x: (D.x + E.x) / 2,
      y: D.y,
      size: 15,
      text: { t: "D、E 收回了" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "根是筆記紙上的變數。箭頭是參考：根指著物件 A。",
      changes: [
        { actor: "root", opacity: 1, scale: 1 },
        { actor: "root-note", opacity: 1, at: "with" },
        { actor: "root-a", opacity: 1 },
        { actor: "a", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "A 又參考 B 和 C。",
      changes: [
        { actor: "a-b", opacity: 1 },
        { actor: "a-c", opacity: 1, at: "with" },
        { actor: "b", opacity: 1, scale: 1 },
        { actor: "c", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "D 和 E 互相指著，外面沒有任何人指著它們。",
      changes: [
        { actor: "d", opacity: 1, scale: 1 },
        { actor: "e", opacity: 1, scale: 1, at: "with" },
        { actor: "d-e", opacity: 1 },
        { actor: "e-d", opacity: 1 },
      ],
    },
    {
      caption: "參考計數：D、E 各被指著一次，計數都是 1，永遠收不回。",
      changes: [
        { actor: "count-d", opacity: 1 },
        { actor: "count-e", opacity: 1, at: "with" },
        { actor: "d", tone: "error", pulse: true },
        { actor: "e", tone: "error", pulse: true, at: "with" },
      ],
    },
    {
      caption: "標記清除：館員從根出發，沿著參考走到 A，做記號。",
      changes: [
        { actor: "root", tone: "active", pulse: true },
        { actor: "root-a", tone: "active" },
        { actor: "a", tone: "ok" },
        { actor: "mark-a", opacity: 1, scale: 1 },
      ],
    },
    {
      caption: "再從 A 走到 B 和 C，也做記號；D 和 E 從根走不到。",
      changes: [
        { actor: "a-b", tone: "active" },
        { actor: "a-c", tone: "active", at: "with" },
        { actor: "b", tone: "ok" },
        { actor: "c", tone: "ok", at: "with" },
        { actor: "mark-b", opacity: 1, scale: 1 },
        { actor: "mark-c", opacity: 1, scale: 1, at: "with" },
      ],
    },
    {
      caption: "清除：沒有記號的 D 和 E 全部收回。",
      changes: [
        { actor: "d", tone: "dim" },
        { actor: "e", tone: "dim", at: "with" },
        { actor: "d-e", tone: "dim", at: "with" },
        { actor: "e-d", tone: "dim", at: "with" },
        { actor: "d", opacity: 0, scale: 0.6, at: 500 },
        { actor: "e", opacity: 0, scale: 0.6, at: "with" },
        { actor: "d-e", opacity: 0, at: "with" },
        { actor: "e-d", opacity: 0, at: "with" },
        { actor: "count-d", opacity: 0, at: "with" },
        { actor: "count-e", opacity: 0, at: "with" },
        { actor: "swept", opacity: 1 },
      ],
    },
  ],
};

export default scene;
