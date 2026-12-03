// Day 02, 「物件型別：把相關的值組在一起」: the type `Book` is the blank
// form, the object `favoriteBook` the filled-in one. TypeScript checks the
// object against the type one property at a time: text, number, true/false.

import type { StoryScene } from "../types.ts";

// The three property rows, and the two columns.
const ROWS = [112, 172, 232] as const;
const SHAPE = 104;
const VALUE = 376;

const PROPS = [
  { type: "title: string", value: 'title: "原子習慣"', check: "文字，符合" },
  { type: "pages: number", value: "pages: 320", check: "數字，符合" },
  {
    type: "finished: boolean",
    value: "finished: false",
    check: "真假值，符合",
  },
] as const;

const scene: StoryScene = {
  id: "day02-object-shape",
  title: "型別是空白表格，物件是填好的表",
  alt: '左邊是型別 Book，規定三個屬性：title: string、pages: number、finished: boolean。右邊是物件 favoriteBook 的實際值：title: "原子習慣"、pages: 320、finished: false。TypeScript 一列一列畫箭頭核對：文字，符合；數字，符合；真假值，符合。',
  floor: null,
  actors: [
    {
      id: "shape-title",
      kind: "label",
      x: SHAPE,
      y: 36,
      size: 15,
      text: { t: "型別 Book" },
      opacity: 0,
    },
    {
      id: "shape-note",
      kind: "label",
      x: SHAPE,
      y: 60,
      size: 13,
      text: { t: "規定形狀" },
      opacity: 0,
    },
    {
      id: "value-title",
      kind: "label",
      x: VALUE,
      y: 36,
      size: 15,
      text: { t: "物件 favoriteBook" },
      opacity: 0,
    },
    {
      id: "value-note",
      kind: "label",
      x: VALUE,
      y: 60,
      size: 13,
      text: { t: "實際的值" },
      opacity: 0,
    },
    ...PROPS.flatMap((prop, index): StoryScene["actors"] => [
      {
        id: `p${index + 1}`,
        kind: "pill",
        x: SHAPE,
        y: ROWS[index] ?? 0,
        w: 152,
        text: { t: prop.type },
        opacity: 0,
        scale: 0.9,
      },
      {
        id: `v${index + 1}`,
        kind: "pill",
        x: VALUE,
        y: ROWS[index] ?? 0,
        w: 152,
        tint: "gold",
        text: { t: prop.value },
        opacity: 0,
        scale: 0.9,
      },
      {
        id: `a${index + 1}`,
        kind: "arrow",
        x: SHAPE + 82,
        y: ROWS[index] ?? 0,
        dx: VALUE - SHAPE - 164,
        dy: 0,
        text: { t: prop.check },
        opacity: 0,
      },
    ]),
    {
      id: "passed",
      kind: "badge",
      glyph: "check",
      x: VALUE + 54,
      y: 60,
      opacity: 0,
      scale: 0.6,
    },
  ],
  beats: [
    {
      caption: "型別 `Book` 是空白表格：規定要有哪些屬性、各是什麼型別。",
      changes: [
        { actor: "shape-title", opacity: 1 },
        { actor: "shape-note", opacity: 1, at: "with" },
        { actor: "p1", opacity: 1, scale: 1, at: 400 },
        { actor: "p2", opacity: 1, scale: 1, at: 700 },
        { actor: "p3", opacity: 1, scale: 1, at: 1000 },
      ],
    },
    {
      caption: "物件 `favoriteBook` 是照著它填好的表，每個屬性都有實際的值。",
      changes: [
        { actor: "value-title", opacity: 1 },
        { actor: "value-note", opacity: 1, at: "with" },
        { actor: "v1", opacity: 1, scale: 1, at: 400 },
        { actor: "v2", opacity: 1, scale: 1, at: 700 },
        { actor: "v3", opacity: 1, scale: 1, at: 1000 },
      ],
    },
    {
      caption:
        'TypeScript 逐一核對：`title` 要文字，`"原子習慣"` 是文字，符合。',
      focus: ["a1", "v1"],
      changes: [
        { actor: "a1", opacity: 1, tone: "active" },
        { actor: "v1", tone: "ok", pulse: true },
      ],
    },
    {
      caption: "`pages` 要數字，`320` 是數字，符合。",
      focus: ["a2", "v2"],
      changes: [
        { actor: "a1", tone: "none" },
        { actor: "a2", opacity: 1, tone: "active", at: "with" },
        { actor: "v2", tone: "ok", pulse: true },
      ],
    },
    {
      caption: "`finished` 要真假值，`false` 是真假值，符合。",
      focus: ["a3", "v3"],
      changes: [
        { actor: "a2", tone: "none" },
        { actor: "a3", opacity: 1, tone: "active", at: "with" },
        { actor: "v3", tone: "ok", pulse: true },
      ],
    },
    {
      caption:
        "三個屬性都符合。少一個、多一個或型別不對，`bun check` 都會回報錯誤。",
      focus: ["value-title", "passed"],
      changes: [
        { actor: "a3", tone: "none" },
        { actor: "passed", opacity: 1, scale: 1 },
      ],
    },
  ],
};

export default scene;
