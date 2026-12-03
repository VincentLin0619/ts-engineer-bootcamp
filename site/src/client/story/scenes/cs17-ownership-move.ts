// CS 17, 「所有權：每本書只登記在一個人名下」: the flowchart under the
// ownership rules. `s1` owns a value; moving it to `s2` makes `s2` the owner
// and `s1` unusable. Using `s1` again is stopped by the compiler; otherwise
// `s2` leaves its scope and the value is freed once: the book goes back.

import type { StoryScene } from "../types.ts";

const S1 = 80;
const S2 = 210;
const HELD_Y = 142;

const scene: StoryScene = {
  id: "cs17-ownership-move",
  title: "所有權：移交之後只剩一個擁有者",
  alt: "左邊兩個人 s1 和 s2，右邊是書庫。s1 建立一個值，值在 s1 手上；移交之後值到了 s2 手上，s1 不能再用。如果又用了 s1，編譯器擋下來，程式編譯不過。沒有再用的話，作用域結束時 s2 離開，值自動釋放，書還回書庫，只釋放一次。",
  actors: [
    { id: "s1", kind: "person", x: S1, y: 226, text: { label: "s1" } },
    {
      id: "s2",
      kind: "person",
      x: S2,
      y: 226,
      text: { label: "s2" },
      opacity: 0,
    },
    {
      id: "library",
      kind: "box",
      icon: "db",
      x: 390,
      y: 236,
      w: 120,
      text: { t: "書庫" },
    },
    {
      id: "book",
      kind: "box",
      icon: "file",
      x: S1,
      y: HELD_Y,
      w: 84,
      text: { t: "值" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "owner",
      kind: "label",
      x: S1,
      y: 102,
      size: 14,
      text: { t: { text: "擁有者", tone: "ok" } },
      opacity: 0,
    },
    {
      id: "scope-end",
      kind: "label",
      x: 145,
      y: 226,
      size: 15,
      text: { t: "作用域結束" },
      opacity: 0,
    },
    {
      id: "s1-note",
      kind: "label",
      x: S1,
      y: 150,
      size: 14,
      text: { t: "不能再用" },
      opacity: 0,
    },
    {
      id: "compiler",
      kind: "box",
      icon: "gear",
      x: 300,
      y: 56,
      w: 130,
      text: { t: "編譯器" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "compiler-note",
      kind: "label",
      x: 300,
      y: 102,
      size: 14,
      text: { t: { text: "編譯不過", tone: "error" } },
      opacity: 0,
    },
    {
      id: "stop",
      kind: "badge",
      glyph: "cross",
      x: 110,
      y: 188,
      opacity: 0,
      scale: 0.6,
    },
    {
      id: "once",
      kind: "badge",
      glyph: "check",
      x: 446,
      y: 150,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "建立 `s1`：值登記在 `s1` 名下，`s1` 是擁有者。",
      changes: [
        { actor: "book", opacity: 1, scale: 1 },
        { actor: "owner", opacity: 1, at: "with" },
        { actor: "s1", tone: "ok", pulse: true },
      ],
    },
    {
      caption: "把 `s1` 交給 `s2` 叫做移交：`s2` 變成擁有者，`s1` 不能再用。",
      changes: [
        { actor: "s2", opacity: 1 },
        { actor: "book", x: S2, arc: 30, dur: 900 },
        { actor: "owner", x: S2, arc: 30, dur: 900, at: "with" },
        { actor: "s2", tone: "ok", at: "with" },
        { actor: "s1", tone: "dim", at: "with" },
        { actor: "s1-note", opacity: 1 },
      ],
    },
    {
      caption: "如果之後又用了 `s1`：編譯器在執行前擋下來，程式編譯不過。",
      changes: [
        { actor: "s1", tone: "error", pulse: true },
        { actor: "stop", opacity: 1, scale: 1, at: "with" },
        { actor: "compiler", opacity: 1, scale: 1, tone: "error" },
        { actor: "compiler-note", opacity: 1 },
      ],
    },
    {
      caption:
        "沒有再用 `s1`：作用域結束、`s2` 離開時，值自動釋放，書還回書庫。",
      focus: ["book", "library"],
      changes: [
        { actor: "compiler", opacity: 0, scale: 0.94 },
        { actor: "compiler-note", opacity: 0, at: "with" },
        { actor: "stop", opacity: 0, at: "with" },
        { actor: "s1", tone: "dim", at: "with" },
        { actor: "s1", opacity: 0, at: 500 },
        { actor: "s1-note", opacity: 0, at: "with" },
        { actor: "s2", opacity: 0, at: "with" },
        { actor: "owner", opacity: 0, at: "with" },
        { actor: "scope-end", opacity: 1 },
        { actor: "book", x: 390, y: 172, arc: 30, dur: 1000, at: "with" },
        { actor: "book", tone: "dim" },
      ],
    },
    {
      caption: "只有 `s2` 擁有值，所以只釋放一次：不會忘了還，也不會還兩次。",
      changes: [
        { actor: "library", pulse: true },
        { actor: "once", opacity: 1, scale: 1, at: "with" },
      ],
    },
  ],
};

export default scene;
