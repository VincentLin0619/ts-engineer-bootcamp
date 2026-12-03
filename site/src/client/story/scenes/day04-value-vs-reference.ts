// Day 04, 「3. 值與參考」: the diagram's two halves built up one name at a
// time. Top: `original` and `sameTodo` both point at the one object.
// Bottom: `a` holds a 1, and `let b = a` copies it, so `b` has a 1 of its
// own. The code player day04-reference goes on to change the object and to
// copy it with `...`; this picture stays with the comparison.

import type { StoryScene } from "../types.ts";

// Names on the left, what they point at on the right.
const NAME_X = 136;
const THING_X = 330;

const scene: StoryScene = {
  id: "day04-value-vs-reference",
  title: "值與參考",
  alt: '上半部是參考：original 和 sameTodo 兩個名字的箭頭都指向同一個物件 { title: "買牛奶", done: false }。下半部是值：a 指向 1，let b = a 複製一份，b 指向自己的 1，兩個各自獨立。',
  height: 340,
  floor: null,
  actors: [
    // Top half: a reference.
    {
      id: "ref-title",
      kind: "label",
      x: 90,
      y: 24,
      size: 14,
      anchor: "start",
      text: { t: "參考：const sameTodo = original" },
      opacity: 0,
    },
    {
      id: "ref-note",
      kind: "label",
      x: 90,
      y: 46,
      size: 13,
      anchor: "start",
      text: { t: "兩個名字指向同一個物件" },
      opacity: 0,
    },
    {
      id: "original",
      kind: "pill",
      x: NAME_X,
      y: 92,
      w: 92,
      text: { t: "original" },
      opacity: 0,
    },
    {
      id: "same",
      kind: "pill",
      x: NAME_X,
      y: 146,
      w: 92,
      text: { t: "sameTodo" },
      opacity: 0,
    },
    {
      id: "object",
      kind: "card",
      x: THING_X,
      y: 119,
      w: 150,
      rows: 2,
      text: { tag: "物件", r1: 'title: "買牛奶"', r2: "done: false" },
      opacity: 0,
      scale: 0.94,
    },
    {
      id: "original-points",
      kind: "arrow",
      x: 186,
      y: 92,
      dx: 66,
      dy: 16,
      opacity: 0,
    },
    {
      id: "same-points",
      kind: "arrow",
      x: 186,
      y: 146,
      dx: 66,
      dy: -16,
      opacity: 0,
    },
    // Bottom half: a value.
    {
      id: "value-title",
      kind: "label",
      x: 90,
      y: 200,
      size: 14,
      anchor: "start",
      text: { t: "值：let b = a" },
      opacity: 0,
    },
    {
      id: "value-note",
      kind: "label",
      x: 90,
      y: 222,
      size: 13,
      anchor: "start",
      text: { t: "複製一份，各自獨立" },
      opacity: 0,
    },
    {
      id: "a",
      kind: "pill",
      x: NAME_X,
      y: 262,
      w: 44,
      text: { t: "a" },
      opacity: 0,
    },
    {
      id: "b",
      kind: "pill",
      x: NAME_X,
      y: 312,
      w: 44,
      text: { t: "b" },
      opacity: 0,
    },
    {
      id: "a-points",
      kind: "arrow",
      x: 164,
      y: 262,
      dx: 140,
      dy: 0,
      opacity: 0,
    },
    {
      id: "b-points",
      kind: "arrow",
      x: 164,
      y: 312,
      dx: 140,
      dy: 0,
      opacity: 0,
    },
    {
      id: "a-value",
      kind: "cell",
      x: THING_X,
      y: 262,
      text: { v: "1" },
      opacity: 0,
    },
    // The copy starts on top of a's 1 and moves down to b.
    {
      id: "b-value",
      kind: "cell",
      x: THING_X,
      y: 262,
      text: { v: "1" },
      opacity: 0,
    },
  ],
  beats: [
    {
      caption: "物件指派時不會被複製：`original` 拿著的是指向物件的參考。",
      changes: [
        { actor: "ref-title", opacity: 1 },
        { actor: "object", opacity: 1, scale: 1 },
        { actor: "original", opacity: 1 },
        { actor: "original-points", opacity: 1, tone: "active" },
      ],
    },
    {
      caption:
        "`const sameTodo = original` 只複製參考：兩個名字指向同一個物件。",
      changes: [
        { actor: "original-points", tone: "none" },
        { actor: "same", opacity: 1 },
        { actor: "same-points", opacity: 1, tone: "active" },
        { actor: "ref-note", opacity: 1, at: "with" },
        { actor: "object", pulse: true },
      ],
    },
    {
      caption: "`number`、`string`、`boolean` 不一樣：`a` 拿著的就是值 `1`。",
      changes: [
        { actor: "same-points", tone: "none" },
        { actor: "value-title", opacity: 1, at: "with" },
        { actor: "a", opacity: 1 },
        { actor: "a-points", opacity: 1 },
        { actor: "a-value", opacity: 1 },
      ],
    },
    {
      caption: "`let b = a` 複製一份值：`b` 有自己的 `1`。",
      changes: [
        { actor: "b-value", opacity: 1, dur: 200 },
        { actor: "b-value", y: 312, tone: "active" },
        { actor: "b", opacity: 1 },
        { actor: "b-points", opacity: 1, at: "with" },
        { actor: "value-note", opacity: 1 },
      ],
    },
    {
      caption: "對照一下：物件只有一個，兩個名字共用；值複製成兩份，各自獨立。",
      changes: [
        { actor: "b-value", tone: "none" },
        { actor: "object", tone: "active", at: "with" },
        { actor: "object", pulse: true },
        { actor: "a-value", tone: "ok", at: 700 },
        { actor: "b-value", tone: "ok", at: "with" },
      ],
    },
  ],
};

export default scene;
